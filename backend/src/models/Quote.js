const mongoose = require("mongoose");

const quoteSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", required: true, index: true },

    category: { type: String, required: true }, // captured from product at request time

    status: {
      type: String,
      enum: ["REQUESTED", "QUOTED", "ACCEPTED", "DECLINED"],
      default: "REQUESTED",
      index: true,
    },

    requestedNote: { type: String },
    adminNotes: { type: String },
    estimatedPricing: { type: Number, min: 0 },
    imageUrl: { type: String },

    respondedAt: { type: Date },
    acceptedAt: { type: Date },
    declinedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Quote", quoteSchema);
