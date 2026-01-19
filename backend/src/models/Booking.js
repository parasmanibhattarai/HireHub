const mongoose = require("mongoose");

const bookingItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    titleSnapshot: { type: String, required: true },
    qty: { type: Number, required: true, min: 1 },
    pricingSnapshot: {
      dailyRate: { type: Number, required: true, min: 0 },
      weeklyRate: { type: Number, min: 0 },
      monthlyRate: { type: Number, min: 0 },
      bond: { type: Number, min: 0, default: 0 },
      minHireDays: { type: Number, min: 1, default: 1 },
      deliveryFee: { type: Number, min: 0, default: 0 },
      gstIncluded: { type: Boolean, default: true },
    },
  },
  { _id: false }
);

const timelineSchema = new mongoose.Schema(
  {
    type: { type: String, required: true }, // EVENT_CREATED, STATUS_CHANGED, PAYMENT...
    note: { type: String },
    byUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    at: { type: Date, default: Date.now },
    payload: { type: mongoose.Schema.Types.Mixed },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingNo: { type: String, required: true, unique: true, index: true },

    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", required: true, index: true },

    items: { type: [bookingItemSchema], required: true },

    site: {
      address: { type: String, required: true },
      suburb: String,
      state: String,
      postcode: String,
      geo: { lat: Number, lng: Number },
    },

    startDate: { type: Date, required: true, index: true },
    endDate: { type: Date, required: true, index: true },

    bookingStatus: {
      type: String,
      enum: ["NEW", "BOOKING", "ACTIVE", "COMPLETED"],
      default: "NEW",
      index: true,
    },

    fulfillmentStatus: {
      type: String,
      enum: [
        "QUOTE_REQUESTED",
        "AWAITING_CONFIRMATION",
        "JOB_CONFIRMED",
        "ON_ROUTE",
        "ON_HIRE",
        "OFF_HIRED",
        "PICKUP_SCHEDULED",
        "JOB_COMPLETED",
        "CANCELLED",
      ],
      default: "QUOTE_REQUESTED",
      index: true,
    },

    paymentStatus: {
      type: String,
      enum: ["UNPAID", "PARTIAL", "PAID", "REFUNDED"],
      default: "UNPAID",
      index: true,
    },

    estimatedTotal: { type: Number, required: true, min: 0 },
    finalTotal: { type: Number, min: 0 },

    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice", default: null },

    timeline: { type: [timelineSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
