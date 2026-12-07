const mongoose = require("mongoose");

const mailLogSchema = new mongoose.Schema(
  {
    to: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    template: {
      type: String,
      required: true,
    },
    body: {
      type: Object,
      default: {},
    },
    status: {
      type: String,
      enum: ["pending", "sent", "failed"],
      default: "pending",
    },
    error: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const MailLog = mongoose.model("MailLog", mailLogSchema);

const createEmailLog = async ({ to, subject, template, body }) => {
  return await MailLog.create({ to, subject, template, body });
};

const updateEmailLogStatus = async (id, status, errorMessage = null) => {
  return await MailLog.findByIdAndUpdate(
    id,
    { status, error: errorMessage },
    { new: true }
  );
};

module.exports = {
  MailLog,
  createEmailLog,
  updateEmailLogStatus,
};
