/* Creating Users In Database */
const mongoose = require("mongoose");

const ROLES = ["CUSTOMER", "SUPPLIER_ADMIN", "SUPPLIER_STAFF", "ADMIN"];

const userSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ROLES, required: true, default: "CUSTOMER" },

    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },

    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },

    passwordHash: { type: String },
    avatarUrl: { type: String },

    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", default: null },

    status: { type: String, enum: ["ACTIVE", "SUSPENDED"], default: "ACTIVE" },

    refreshTokenHash: { type: String, default: null } // rotate + revoke
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
