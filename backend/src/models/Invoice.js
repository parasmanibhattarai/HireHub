const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNo: { type: String, required: true, unique: true, index: true },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, index: true },

    status: { type: String, enum: ["DRAFT", "ISSUED", "PAID", "VOID"], default: "ISSUED" },
    issuedAt: { type: Date, default: Date.now },
    dueAt: { type: Date },

    lineItems: [
      { label: String, qty: Number, unitPrice: Number, total: Number },
    ],
    totals: {
      subtotal: Number,
      gst: Number,
      total: Number,
    },

    pdfUrl: { type: String, default: null }, // later we generate PDF and upload to S3
  },
  { timestamps: true }
);

module.exports = mongoose.model("Invoice", invoiceSchema);
