require("dotenv").config()

const express  = require("express")
const cors     = require("cors")
const mongoose = require("mongoose")
const jwt      = require("jsonwebtoken")

const User      = require("./models/User")
const Skill     = require("./models/Skill")
const Dashboard = require("./models/Dashboard")
const Goal      = require("./models/Goal")
const Placement = require("./models/Placement")
const protect   = require("./middleware/auth")

const app = express()

// ─── DB (Serverless-cached connection) ─────────────────────────────────────
let cachedConn = global.__skilltrackMongooseConn || null

async function connectDB() {
  const uri = process.env.MONGO_URI
  if (!uri) {
    throw new Error("MONGO_URI environment variable is not configured.")
  }
  if (mongoose.connection.readyState === 1) return mongoose.connection
  if (!cachedConn) {
    cachedConn = mongoose.connect(uri).then((m) => {
      console.log("✅ MongoDB Connected")
      return m
    })
    global.__skilltrackMongooseConn = cachedConn
  }
  try {
    return await cachedConn
  } catch (err) {
    cachedConn = null
    global.__skilltrackMongooseConn = null
    throw err
  }
}

// ─── MIDDLEWARE ─────────────────────────────────────────────────────────────
app.use(cors())
app.use(express.json())

// ─── HELPERS ────────────────────────────────────────────────────────────────
function signToken(id) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET environment variable is not configured.")
  }
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" })
}

function sendError(res, status, message) {
  return res.status(status).json({ error: message })
}

async function ensureDB(req, res, next) {
  try {
    await connectDB()
    next()
  } catch (err) {
    console.error("❌ MongoDB Error:", err.message)
    return sendError(res, 503, "Database unavailable. Check MONGO_URI configuration.")
  }
}

// ─── HEALTH ─────────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "SkillTrack API Running",
    dbConfigured: Boolean(process.env.MONGO_URI),
  })
})

app.use(ensureDB)

// ═══════════════════════════════════════════════════════════════════════════
// AUTH ROUTES
// ═══════════════════════════════════════════════════════════════════════════

// POST /auth/register
app.post("/auth/register", async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body

    // Validation
    if (!name || !email || !password || !confirmPassword) {
      return sendError(res, 400, "All fields are required.")
    }
    if (name.trim().length < 2) {
      return sendError(res, 400, "Name must be at least 2 characters.")
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return sendError(res, 400, "Please enter a valid email address.")
    }
    if (password.length < 6) {
      return sendError(res, 400, "Password must be at least 6 characters.")
    }
    if (password !== confirmPassword) {
      return sendError(res, 400, "Passwords do not match.")
    }

    const exists = await User.findOne({ email: email.toLowerCase() })
    if (exists) {
      return sendError(res, 409, "An account with this email already exists.")
    }

    const user = await User.create({ name: name.trim(), email: email.toLowerCase(), password })

    const token = signToken(user._id)
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email }
    })
  } catch (err) {
    console.error("Register error:", err)
    sendError(res, 500, "Registration failed. Please try again.")
  }
})

// POST /auth/login
app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return sendError(res, 400, "Email and password are required.")
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return sendError(res, 401, "Invalid email or password.")
    }

    const valid = await user.comparePassword(password)
    if (!valid) {
      return sendError(res, 401, "Invalid email or password.")
    }

    const token = signToken(user._id)
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email }
    })
  } catch (err) {
    console.error("Login error:", err)
    sendError(res, 500, "Login failed. Please try again.")
  }
})

// GET /auth/me  — verify token + return user profile
app.get("/auth/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password")
    if (!user) return sendError(res, 404, "User not found.")
    res.json({ id: user._id, name: user.name, email: user.email })
  } catch (err) {
    sendError(res, 500, "Could not fetch user.")
  }
})

// ═══════════════════════════════════════════════════════════════════════════
// ALL ROUTES BELOW ARE PROTECTED
// ═══════════════════════════════════════════════════════════════════════════

// ─── SKILLS ─────────────────────────────────────────────────────────────────

app.get("/skills", protect, async (req, res) => {
  try {
    const skills = await Skill.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.json(skills)
  } catch (err) {
    sendError(res, 500, "Error fetching skills.")
  }
})

app.post("/addSkill", protect, async (req, res) => {
  try {
    const { skill, category, level, progress, notes } = req.body
    if (!skill || !skill.trim()) return sendError(res, 400, "Skill name is required.")

    const newSkill = await Skill.create({
      userId: req.userId,
      skill: skill.trim(),
      category: category || "Frontend",
      level: level || "Beginner",
      progress: Math.min(100, Math.max(0, Number(progress) || 0)),
      notes: notes || ""
    })
    res.status(201).json(newSkill)
  } catch (err) {
    sendError(res, 500, "Error saving skill.")
  }
})

app.put("/updateSkill/:id", protect, async (req, res) => {
  try {
    const { skill, level, progress, notes } = req.body
    if (!skill || !skill.trim()) return sendError(res, 400, "Skill name is required.")

    const updated = await Skill.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        skill: skill.trim(),
        level,
        progress: Math.min(100, Math.max(0, Number(progress) || 0)),
        notes: notes || ""
      },
      { new: true, runValidators: true }
    )
    if (!updated) return sendError(res, 404, "Skill not found.")
    res.json(updated)
  } catch (err) {
    sendError(res, 500, "Error updating skill.")
  }
})

app.delete("/deleteSkill/:id", protect, async (req, res) => {
  try {
    const deleted = await Skill.findOneAndDelete({ _id: req.params.id, userId: req.userId })
    if (!deleted) return sendError(res, 404, "Skill not found.")
    res.json({ message: "Skill deleted." })
  } catch (err) {
    sendError(res, 500, "Error deleting skill.")
  }
})

// ─── DASHBOARD ──────────────────────────────────────────────────────────────

app.get("/dashboard", protect, async (req, res) => {
  try {
    let dashboard = await Dashboard.findOne({ userId: req.userId })
    if (!dashboard) {
      dashboard = await Dashboard.create({
        userId: req.userId,
        dsaProblems: 0,
        projectsBuilt: 0,
        currentFocus: ""
      })
    }
    res.json(dashboard)
  } catch (err) {
    sendError(res, 500, "Error fetching dashboard.")
  }
})

app.put("/dashboard", protect, async (req, res) => {
  try {
    const { dsaProblems, projectsBuilt, currentFocus } = req.body
    const dashboard = await Dashboard.findOneAndUpdate(
      { userId: req.userId },
      {
        dsaProblems: Math.max(0, Number(dsaProblems) || 0),
        projectsBuilt: Math.max(0, Number(projectsBuilt) || 0),
        currentFocus: (currentFocus || "").trim()
      },
      { new: true, upsert: true, runValidators: true }
    )
    res.json(dashboard)
  } catch (err) {
    sendError(res, 500, "Error updating dashboard.")
  }
})

// ─── GOALS ──────────────────────────────────────────────────────────────────

app.get("/goals", protect, async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.json(goals)
  } catch (err) {
    sendError(res, 500, "Error fetching goals.")
  }
})

app.post("/addGoal", protect, async (req, res) => {
  try {
    const { title, description, dueDate } = req.body
    if (!title || !title.trim()) return sendError(res, 400, "Goal title is required.")

    const goal = await Goal.create({
      userId: req.userId,
      title: title.trim(),
      description: (description || "").trim(),
      dueDate: dueDate || ""
    })
    res.status(201).json(goal)
  } catch (err) {
    sendError(res, 500, "Error adding goal.")
  }
})

app.put("/updateGoal/:id", protect, async (req, res) => {
  try {
    const { title, description, completed, dueDate } = req.body
    const updated = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { title, description, completed, dueDate },
      { new: true, runValidators: true }
    )
    if (!updated) return sendError(res, 404, "Goal not found.")
    res.json(updated)
  } catch (err) {
    sendError(res, 500, "Error updating goal.")
  }
})

app.delete("/deleteGoal/:id", protect, async (req, res) => {
  try {
    const deleted = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.userId })
    if (!deleted) return sendError(res, 404, "Goal not found.")
    res.json({ message: "Goal deleted." })
  } catch (err) {
    sendError(res, 500, "Error deleting goal.")
  }
})

// ─── PLACEMENTS ──────────────────────────────────────────────────────────────

app.get("/placements", protect, async (req, res) => {
  try {
    const placements = await Placement.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.json(placements)
  } catch (err) {
    sendError(res, 500, "Error fetching placements.")
  }
})

app.post("/addPlacement", protect, async (req, res) => {
  try {
    const { company, role, status, notes, appliedDate, interviewDate } = req.body
    if (!company || !company.trim()) return sendError(res, 400, "Company name is required.")

    const placement = await Placement.create({
      userId: req.userId,
      company: company.trim(),
      role: (role || "").trim(),
      status: status || "Applied",
      notes: (notes || "").trim(),
      appliedDate: appliedDate || "",
      interviewDate: interviewDate || ""
    })
    res.status(201).json(placement)
  } catch (err) {
    sendError(res, 500, "Error adding placement.")
  }
})

app.put("/updatePlacement/:id", protect, async (req, res) => {
  try {
    const { company, role, status, notes, appliedDate, interviewDate } = req.body
    if (!company || !company.trim()) return sendError(res, 400, "Company name is required.")

    const updated = await Placement.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { company: company.trim(), role, status, notes, appliedDate, interviewDate },
      { new: true, runValidators: true }
    )
    if (!updated) return sendError(res, 404, "Application not found.")
    res.json(updated)
  } catch (err) {
    sendError(res, 500, "Error updating placement.")
  }
})

app.delete("/deletePlacement/:id", protect, async (req, res) => {
  try {
    const deleted = await Placement.findOneAndDelete({ _id: req.params.id, userId: req.userId })
    if (!deleted) return sendError(res, 404, "Application not found.")
    res.json({ message: "Application deleted." })
  } catch (err) {
    sendError(res, 500, "Error deleting placement.")
  }
})

// ─── START / EXPORT ──────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000
if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`))
    })
    .catch((err) => {
      console.error("❌ Startup error:", err.message)
      process.exit(1)
    })
}

module.exports = app