import { useState, useEffect, useCallback, useRef } from "react"
import Navbar      from "./components/Navbar"
import Toast       from "./components/Toast"
import AuthPage    from "./components/AuthPage"
import DashboardView from "./components/DashboardView"
import SkillsView    from "./components/SkillsView"
import GoalsView     from "./components/GoalsView"
import PlacementView from "./components/PlacementView"
import AnalyticsView from "./components/AnalyticsView"
import { ACHIEVEMENTS } from "./components/Achievements"
import { apiGet } from "./api"

// ─── Toast hook ───────────────────────────────────────────────────────────────
function useToasts() {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const showToast = useCallback((message, type = "success") => {
    const id = ++idRef.current
    setToasts(t => [...t, { id, message, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000)
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(t => t.filter(x => x.id !== id))
  }, [])

  return { toasts, showToast, removeToast }
}

// ─── Achievement tracker hook ─────────────────────────────────────────────────
function useAchievementTracker(context, showToast, isReady) {
  const prevUnlocked = useRef(new Set())
  const initialized  = useRef(false)

  useEffect(() => {
    if (!isReady) return

    ACHIEVEMENTS.forEach(a => {
      const isUnlocked = a.check(context)
      if (isUnlocked && !prevUnlocked.current.has(a.id)) {
        // Only toast AFTER initial load — not on first render
        if (initialized.current) {
          showToast(`🏅 Achievement unlocked: ${a.title}!`, "success")
        }
        prevUnlocked.current.add(a.id)
      }
    })
    initialized.current = true
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context.skills, context.dsaProblems, context.projectsBuilt, context.goals, context.placements])
}

// ─── Main App ─────────────────────────────────────────────────────────────────
function App() {
  // ── Auth state ─────────────────────────────────────────────────────────────
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("skilltrack-user")
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  // ── Navigation ─────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState("dashboard")

  // ── Dark mode ──────────────────────────────────────────────────────────────
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("skilltrack-dark") === "true"
  })
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light")
    localStorage.setItem("skilltrack-dark", darkMode)
  }, [darkMode])

  // ── App data ───────────────────────────────────────────────────────────────
  const [skills,       setSkills]       = useState([])
  const [dsaProblems,  setDsaProblems]  = useState(0)
  const [projectsBuilt,setProjectsBuilt]= useState(0)
  const [currentFocus, setCurrentFocus] = useState("")
  const [goals,        setGoals]        = useState([])
  const [placements,   setPlacements]   = useState([])
  const [loading,      setLoading]      = useState(false)
  const [dataReady,    setDataReady]    = useState(false)

  const { toasts, showToast, removeToast } = useToasts()

  // Achievements — only fire after data is loaded
  useAchievementTracker(
    { skills, dsaProblems, projectsBuilt, goals, placements },
    showToast,
    dataReady
  )

  // ── Fetch all user data ────────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    // Defer state updates so the effect only starts the async synchronization.
    await Promise.resolve()
    setLoading(true)
    setDataReady(false)
    try {
      const [skillsRes, dashRes, goalsRes, placementsRes] = await Promise.all([
        apiGet("/skills"),
        apiGet("/dashboard"),
        apiGet("/goals"),
        apiGet("/placements")
      ])

      const responses = [skillsRes, dashRes, goalsRes, placementsRes]

      // If any request returns 401 the token is invalid — log out
      if (responses.some(r => r.status === 401)) {
        handleLogout()
        return
      }

      if (responses.some(r => !r.ok)) {
        throw new Error("Failed to load one or more workspace resources.")
      }

      const [skillsData, dashData, goalsData, placementsData] = await Promise.all(
        responses.map(r => r.json())
      )

      setSkills(Array.isArray(skillsData) ? skillsData : [])
      setDsaProblems(dashData.dsaProblems   ?? 0)
      setProjectsBuilt(dashData.projectsBuilt ?? 0)
      setCurrentFocus(dashData.currentFocus  ?? "")
      setGoals(Array.isArray(goalsData) ? goalsData : [])
      setPlacements(Array.isArray(placementsData) ? placementsData : [])
    } catch (err) {
      console.error("Fetch error:", err)
      showToast("⚠️ Could not connect to backend", "error")
    } finally {
      setLoading(false)
      setDataReady(true)
    }
  }, [showToast])

  // Fetch data whenever user logs in
  useEffect(() => {
    if (user) void Promise.resolve().then(fetchAll)
  }, [user, fetchAll])

  // ── Auth handlers ──────────────────────────────────────────────────────────
  function handleAuth(authUser) {
    setUser(authUser)
    setActiveTab("dashboard")
    showToast(`👋 Welcome, ${authUser.name}!`, "success")
  }

  function handleLogout() {
    localStorage.removeItem("skilltrack-token")
    localStorage.removeItem("skilltrack-user")
    setUser(null)
    setSkills([]); setGoals([]); setPlacements([])
    setDsaProblems(0); setProjectsBuilt(0); setCurrentFocus("")
    setDataReady(false)
    setActiveTab("dashboard")
  }

  // ── Session restore: verify token on mount ─────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem("skilltrack-token")
    const storedUser = localStorage.getItem("skilltrack-user")
    if (token && storedUser) {
      // Verify token is still valid
      apiGet("/auth/me").then(res => {
        if (res.status === 401) handleLogout()
      }).catch(() => {})
    }
  }, [])

  // ── Show auth page if not logged in ───────────────────────────────────────
  if (!user) {
    return (
      <>
        <AuthPage onAuth={handleAuth} />
        <Toast toasts={toasts} onRemove={removeToast} />
      </>
    )
  }

  // ── Page titles / subtitles ───────────────────────────────────────────────
  const PAGE_META = {
    dashboard: { title: "Your learning overview", sub: "A clear view of your progress and what to focus on next" },
    skills:    { title: "My skills",              sub: "Build your skill inventory and track your growth" },
    goals:     { title: "Study goals",            sub: "Turn your learning plans into consistent progress" },
    placement: { title: "Placement tracker",      sub: "Keep applications, assessments, and interviews organized" },
    analytics: { title: "Your analytics",        sub: "Spot strengths, gaps, and opportunities to improve" }
  }
  const meta = PAGE_META[activeTab] || PAGE_META.dashboard

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode(d => !d)}
        user={user}
        onLogout={handleLogout}
      />

      <main className="container">
        <div className="page-header">
          <h1>{meta.title}</h1>
          <p className="page-header__subtitle">{meta.sub}</p>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner" />
            <p>Loading your data…</p>
          </div>
        ) : (
          <>
            {activeTab === "dashboard" && (
              <DashboardView
                skills={skills}
                goals={goals}
                placements={placements}
                dsaProblems={dsaProblems}
                setDsaProblems={setDsaProblems}
                projectsBuilt={projectsBuilt}
                setProjectsBuilt={setProjectsBuilt}
                currentFocus={currentFocus}
                setCurrentFocus={setCurrentFocus}
                showToast={showToast}
              />
            )}
            {activeTab === "skills" && (
              <SkillsView
                skills={skills}
                onSkillsChange={setSkills}
                showToast={showToast}
              />
            )}
            {activeTab === "goals" && (
              <GoalsView
                goals={goals}
                onGoalsChange={setGoals}
                showToast={showToast}
              />
            )}
            {activeTab === "placement" && (
              <PlacementView
                placements={placements}
                onPlacementsChange={setPlacements}
                showToast={showToast}
              />
            )}
            {activeTab === "analytics" && (
              <AnalyticsView
                skills={skills}
                dsaProblems={dsaProblems}
                projectsBuilt={projectsBuilt}
              />
            )}
          </>
        )}
      </main>

      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  )
}

export default App