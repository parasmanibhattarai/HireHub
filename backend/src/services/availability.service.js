const mongoose = require("mongoose");
const InventoryLedger = require("../models/InventoryLedger");

function toYYYYMMDD(date) {
  const d = new Date(date);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function eachDay(start, end) {
  const s = new Date(start);
  const e = new Date(end);
  s.setHours(0,0,0,0);
  e.setHours(0,0,0,0);
  const days = [];
  for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
    days.push(toYYYYMMDD(d));
  }
  return days;
}

/**
 * Reserve qty for each day for each product.
 * This is the critical anti-double-booking logic.
 */
async function reserveRange({ session, supplierId, productId, stockTotal, startDate, endDate, qty }) {
  const dates = eachDay(startDate, endDate);

  for (const date of dates) {
    // Ensure ledger exists
    await InventoryLedger.updateOne(
      { productId, date },
      {
        $setOnInsert: { productId, supplierId, date, reservedQty: 0 },
        $set: { stockTotal },
      },
      { upsert: true, session }
    );

    // Atomic reserve (guard against exceeding stock)
    const updated = await InventoryLedger.findOneAndUpdate(
      {
        productId,
        date,
        $expr: { $lte: [{ $add: ["$reservedQty", qty] }, "$stockTotal"] },
      },
      { $inc: { reservedQty: qty } },
      { new: true, session }
    );

    if (!updated) {
      const err = new Error(`Insufficient availability for product ${productId} on ${date}`);
      err.statusCode = 409;
      throw err;
    }
  }
}

/**
 * Release reservation (used for cancel, or if booking fails)
 */
async function releaseRange({ session, productId, startDate, endDate, qty }) {
  const dates = eachDay(startDate, endDate);
  for (const date of dates) {
    await InventoryLedger.updateOne(
      { productId, date },
      { $inc: { reservedQty: -qty } },
      { session }
    );
  }
}

module.exports = { reserveRange, releaseRange };
