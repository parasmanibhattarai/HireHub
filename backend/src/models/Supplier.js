const mongoose = require("mongoose");

const supplierSchema = new mongoose.Schema(
  {
    businessName: { type: String, required: true, trim: true },
    abn: { type: String, required: true, trim: true },

    description: { type: String },
    website: { type: String },
    logoUrl: { type: String },

    addresses: [
      {
        label: String,
        street: String,
        suburb: String,
        state: String,
        postcode: String,
        geo: {
          lat: Number,
          lng: Number,
        },
      },
    ],

    contact: {
      name: String,
      email: String,
      phone: String,
    },

    billing: {
      payoutMethod: {
        type: String,
        enum: ["BANK", "STRIPE"],
        default: "BANK",
      },
      bankAccountName: String,
      bankBsb: String,
      bankAccountNumber: String,
      bankMasked: String,
      stripeAccountId: String,
    },

    notificationPrefs: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
      push: { type: Boolean, default: true },
    },

    verificationStatus: {
      type: String,
      enum: ["PENDING", "VERIFIED", "REJECTED"],
      default: "PENDING",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Supplier", supplierSchema);
