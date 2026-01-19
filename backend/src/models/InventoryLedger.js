const mongoose = require("mongoose");

const inventoryLedgerSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", required: true, index: true },
    date: { type: String, required: true, index: true }, // "YYYY-MM-DD"

    stockTotal: { type: Number, required: true, min: 0 },
    reservedQty: { type: Number, required: true, min: 0, default: 0 },
  },
  { timestamps: true }
);

inventoryLedgerSchema.index({ productId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("InventoryLedger", inventoryLedgerSchema);
