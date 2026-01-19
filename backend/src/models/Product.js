const mongoose = require("mongoose");
const crypto = require("crypto");

const pricingSchema = new mongoose.Schema(
  {
    dailyRate: { type: Number, required: true, min: 0 },
    weeklyRate: { type: Number, min: 0 },
    monthlyRate: { type: Number, min: 0 },
    bond: { type: Number, default: 0, min: 0 },
    minHireDays: { type: Number, default: 1, min: 1 },
    deliveryFee: { type: Number, default: 0, min: 0 },
    gstIncluded: { type: Boolean, default: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", required: true, index: true },
    productCode: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
      default: () => crypto.randomUUID(),
    },

    category: { type: String, required: true, trim: true, index: true },
    title: { type: String, required: true, trim: true, index: true },
    description: { type: String, default: "" },

    images: [{ type: String }], // store URLs from S3/Cloudinary later

    specs: { type: mongoose.Schema.Types.Mixed, default: {} }, // flexible (height, weight, power, etc.)

    pricing: { type: pricingSchema, required: true },

    stockTotal: { type: Number, required: true, min: 0, default: 0 },
    status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE", index: true },
  },
  { timestamps: true }
);

// Text search for catalog
productSchema.index({ title: "text", description: "text", category: "text" });

module.exports = mongoose.model("Product", productSchema);
