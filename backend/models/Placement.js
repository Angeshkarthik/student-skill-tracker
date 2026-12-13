const mongoose = require("mongoose")

const placementSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true
    },
    role: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      default: "Applied",
      enum: ["Applied", "OA", "Interview", "Offer", "Rejected"]
    },
    notes: {
      type: String,
      default: ""
    },
    appliedDate: {
      type: String,
      default: ""
    },
    interviewDate: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
)

module.exports = mongoose.model("Placement", placementSchema)
