const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Product = require("../models/Product");
const Counter = require("../models/Counter");
const { bookingNoFromNow } = require("../utils/id");
const { reserveRange, releaseRange } = require("./availability.service");

function calcEstimatedTotal({ items, startDate, endDate }) {
  const ms = new Date(endDate) - new Date(startDate);
  const days = Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)) + 1); // inclusive range
  let total = 0;

  for (const it of items) {
    const rate = it.pricingSnapshot.dailyRate || 0;
    total += rate * it.qty * days;
    total += (it.pricingSnapshot.deliveryFee || 0); // simple add; refine later
    total += (it.pricingSnapshot.bond || 0);        // include bond if you want; or separate
  }
  return Math.max(0, Math.round(total));
}

function computeCustomerBookingStatus(fulfillmentStatus) {
  if (fulfillmentStatus === "CANCELLED") return "COMPLETED";
  if (["QUOTE_REQUESTED", "AWAITING_CONFIRMATION"].includes(fulfillmentStatus)) return "NEW";
  if (["JOB_CONFIRMED", "ON_ROUTE"].includes(fulfillmentStatus)) return "BOOKING";
  if (["ON_HIRE", "OFF_HIRED", "PICKUP_SCHEDULED"].includes(fulfillmentStatus)) return "ACTIVE";
  if (["JOB_COMPLETED"].includes(fulfillmentStatus)) return "COMPLETED";
  return "NEW";
}

const ALLOWED_NEXT = {
  QUOTE_REQUESTED: ["AWAITING_CONFIRMATION", "CANCELLED"],
  AWAITING_CONFIRMATION: ["JOB_CONFIRMED", "CANCELLED"],
  JOB_CONFIRMED: ["ON_ROUTE", "CANCELLED"],
  ON_ROUTE: ["ON_HIRE", "CANCELLED"],
  ON_HIRE: ["OFF_HIRED"],
  OFF_HIRED: ["PICKUP_SCHEDULED"],
  PICKUP_SCHEDULED: ["JOB_COMPLETED"],
  JOB_COMPLETED: [],
  CANCELLED: [],
};

async function nextBookingNo(session) {
  const c = await Counter.findOneAndUpdate(
    { key: "booking" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true, session }
  );
  return bookingNoFromNow(c.seq);
}

async function createBooking({ customerId, items, site, startDate, endDate, note }) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1) Fetch products and build snapshots (security: don’t trust client rates/title)
    const productIds = items.map(i => i.productId);
    const products = await Product.find({ _id: { $in: productIds }, status: "ACTIVE" }).session(session);

    if (products.length !== productIds.length || products.length === 0) {
      const err = new Error("One or more products not found/active");
      err.statusCode = 404;
      throw err;
    }

    // Derive supplier from products and ensure single supplier
    const supplierId = products[0].supplierId.toString();
    const mixedSupplier = products.some(p => p.supplierId.toString() !== supplierId);
    if (mixedSupplier) {
      const err = new Error("All products in a booking must belong to the same supplier");
      err.statusCode = 400;
      throw err;
    }

    const productMap = new Map(products.map(p => [p._id.toString(), p]));

    const bookingItems = items.map(i => {
      const p = productMap.get(i.productId);
      return {
        productId: p._id,
        titleSnapshot: p.title,
        qty: i.qty,
        pricingSnapshot: { ...p.pricing.toObject() },
      };
    });

    // 2) Reserve inventory across date range (ledger)
    for (const it of bookingItems) {
      const p = productMap.get(it.productId.toString());
      await reserveRange({
        session,
        supplierId,
        productId: p._id,
        stockTotal: p.stockTotal,
        startDate,
        endDate,
        qty: it.qty,
      });
    }

    // 3) Create booking
    const bookingNo = await nextBookingNo(session);
    const estimatedTotal = calcEstimatedTotal({ items: bookingItems, startDate, endDate });

    const created = await Booking.create(
      [{
        bookingNo,
        customerId,
        supplierId,
        items: bookingItems,
        site,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        estimatedTotal,
        bookingStatus: "NEW",
        fulfillmentStatus: "QUOTE_REQUESTED",
        timeline: [
          { type: "EVENT_CREATED", note: note || "Booking created (quote requested)", byUserId: customerId },
        ],
      }],
      { session }
    );

    await session.commitTransaction();
    session.endSession();
    return created[0];
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
}

async function listCustomerBookings({ customerId, tab }) {
  const map = { new: "NEW", booking: "BOOKING", active: "ACTIVE", completed: "COMPLETED" };
  const bookingStatus = map[tab] || "NEW";
  return Booking.find({ customerId, bookingStatus }).sort({ createdAt: -1 });
}

async function listSupplierBookings({ supplierId, status }) {
  const q = {};
  if (supplierId) q.supplierId = supplierId;
  if (status) q.fulfillmentStatus = status;
  return Booking.find(q).sort({ createdAt: -1 });
}

async function updateFulfillmentStatus({ supplierUserId, supplierId, bookingId, status, note }) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const q = { _id: bookingId };
    if (supplierId) q.supplierId = supplierId;
    const booking = await Booking.findOne(q).session(session);
    if (!booking) {
      const err = new Error("Booking not found");
      err.statusCode = 404;
      throw err;
    }

    const current = booking.fulfillmentStatus;
    const allowed = ALLOWED_NEXT[current] || [];
    if (!allowed.includes(status)) {
      const err = new Error(`Invalid transition: ${current} → ${status}`);
      err.statusCode = 400;
      throw err;
    }

    booking.fulfillmentStatus = status;
    booking.bookingStatus = computeCustomerBookingStatus(status);

    booking.timeline.push({
      type: "STATUS_CHANGED",
      note: note || `${current} → ${status}`,
      byUserId: supplierUserId,
      payload: { from: current, to: status },
    });

    // If cancelled by supplier before hire starts: release reserved inventory
    if (status === "CANCELLED") {
      for (const it of booking.items) {
        await releaseRange({
          session,
          productId: it.productId,
          startDate: booking.startDate,
          endDate: booking.endDate,
          qty: it.qty,
        });
      }
    }

    await booking.save({ session });

    await session.commitTransaction();
    session.endSession();
    return booking;
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
}

async function customerCancel({ customerId, bookingId }) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const booking = await Booking.findOne({ _id: bookingId, customerId }).session(session);
    if (!booking) {
      const err = new Error("Booking not found");
      err.statusCode = 404;
      throw err;
    }

    if (!["QUOTE_REQUESTED", "AWAITING_CONFIRMATION", "JOB_CONFIRMED"].includes(booking.fulfillmentStatus)) {
      const err = new Error("Cannot cancel at this stage");
      err.statusCode = 400;
      throw err;
    }

    const from = booking.fulfillmentStatus;
    booking.fulfillmentStatus = "CANCELLED";
    booking.bookingStatus = "COMPLETED";

    booking.timeline.push({
      type: "CUSTOMER_CANCELLED",
      note: "Cancelled by customer",
      byUserId: customerId,
      payload: { from, to: "CANCELLED" },
    });

    for (const it of booking.items) {
      await releaseRange({
        session,
        productId: it.productId,
        startDate: booking.startDate,
        endDate: booking.endDate,
        qty: it.qty,
      });
    }

    await booking.save({ session });

    await session.commitTransaction();
    session.endSession();
    return booking;
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
}

async function customerOffHire({ customerId, bookingId, note }) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const booking = await Booking.findOne({ _id: bookingId, customerId }).session(session);
    if (!booking) {
      const err = new Error("Booking not found");
      err.statusCode = 404;
      throw err;
    }

    if (booking.fulfillmentStatus !== "ON_HIRE") {
      const err = new Error("Can only off-hire when ON_HIRE");
      err.statusCode = 400;
      throw err;
    }

    booking.fulfillmentStatus = "OFF_HIRED";
    booking.bookingStatus = computeCustomerBookingStatus("OFF_HIRED");

    booking.timeline.push({
      type: "CUSTOMER_OFF_HIRE",
      note: note || "Customer marked off-hire",
      byUserId: customerId,
      payload: { from: "ON_HIRE", to: "OFF_HIRED" },
    });

    await booking.save({ session });

    await session.commitTransaction();
    session.endSession();
    return booking;
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
}

module.exports = {
  createBooking,
  listCustomerBookings,
  listSupplierBookings,
  updateFulfillmentStatus,
  customerCancel,
  customerOffHire,
};
