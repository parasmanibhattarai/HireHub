const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    type: { type: String, required: true },
    message: { type: String, required: true },
    quoteId: { type: mongoose.Schema.Types.ObjectId, ref: "Quote" },
    targetRole: { type: String, default: "ADMIN" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
