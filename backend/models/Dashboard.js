const mongoose = require("mongoose")

const dashboardSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },
    dsaProblems: {
      type: Number,
      default: 0,
      min: 0
    },
    projectsBuilt: {
      type: Number,
      default: 0,
      min: 0
    },
    currentFocus: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
)

module.exports = mongoose.model("Dashboard", dashboardSchema)