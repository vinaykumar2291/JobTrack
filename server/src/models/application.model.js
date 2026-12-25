
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      minlength: [2, "Company name must be at least 2 characters"],
    },

    jobRole: {
      type: String,
      required: [true, "Job role is required"],
      trim: true,
      minlength: [2, "Job role must be at least 2 characters"],
    },

    status: {
      type: String,
      enum: {
        values: ["Applied", "Interview", "Selected", "Rejected"],
        message: "Invalid application status",
      },
      default: "Applied",
    },

    appliedDate: {
      type: Date,
      default: Date.now,
    },

    jobDescription: {
      type: String,
      trim: true,
    },

    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Application = mongoose.model("Application", applicationSchema);

module.exports = Application;
