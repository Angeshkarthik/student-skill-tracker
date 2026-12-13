const mongoose = require("mongoose")

const skillSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    skill: {
      type: String,
      required: [true, "Skill name is required"],
      trim: true
    },
    category: {
      type: String,
      default: "Frontend",
      enum: ["Frontend", "Backend", "Database", "Programming", "Tools"]
    },
    level: {
      type: String,
      default: "Beginner",
      enum: ["Beginner", "Intermediate", "Advanced", "Expert"]
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    notes: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
)

module.exports = mongoose.model("Skill", skillSchema)