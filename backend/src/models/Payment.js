const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    provider: { type: String, enum: ["STRIPE"], default: "STRIPE" },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "aud" },

    status: { type: String, enum: ["INITIATED", "SUCCEEDED", "FAILED", "REFUNDED"], default: "INITIATED", index: true },
    providerIntentId: { type: String, index: true },

    paidAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
