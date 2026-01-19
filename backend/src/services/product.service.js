const mongoose = require("mongoose");
const Product = require("../models/Product");
const InventoryLedger = require("../models/InventoryLedger");

function todayYYYYMMDD() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

async function createProduct({ supplierId, data }) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const product = await Product.create([{ ...data, supplierId }], { session });
    const created = product[0];

    // create/update today's ledger row (so dashboard can compute availability)
    const date = todayYYYYMMDD();
    await InventoryLedger.updateOne(
      { productId: created._id, date },
      {
        $setOnInsert: {
          productId: created._id,
          supplierId,
          date,
          reservedQty: 0,
        },
        $set: {
          stockTotal: created.stockTotal,
        },
      },
      { upsert: true, session }
    );

    await session.commitTransaction();
    session.endSession();
    return created;
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
}

async function listSupplierProducts({ supplierId, search, category, status, page = 1, limit = 20 }) {
  const q = { supplierId };
  if (category) q.category = category;
  if (status) q.status = status;

  if (search) {
    q.$text = { $search: search };
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [items, total] = await Promise.all([
    Product.find(q)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(q),
  ]);

  return { items, total, page: Number(page), limit: Number(limit) };
}

async function getProductForSupplier({ supplierId, productId }) {
  const product = await Product.findOne({ _id: productId, supplierId });
  return product;
}

async function updateProduct({ supplierId, productId, data }) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const updated = await Product.findOneAndUpdate(
      { _id: productId, supplierId },
      { $set: data },
      { new: true, session }
    );

    if (!updated) {
      const e = new Error("Product not found");
      e.statusCode = 404;
      throw e;
    }

    // keep today's ledger stockTotal aligned
    const date = todayYYYYMMDD();
    await InventoryLedger.updateOne(
      { productId: updated._id, date },
      {
        $setOnInsert: {
          productId: updated._id,
          supplierId,
          date,
          reservedQty: 0,
        },
        $set: { stockTotal: updated.stockTotal },
      },
      { upsert: true, session }
    );

    await session.commitTransaction();
    session.endSession();
    return updated;
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
}

async function deleteProduct({ supplierId, productId }) {
  // soft delete recommended: status INACTIVE
  const updated = await Product.findOneAndUpdate(
    { _id: productId, supplierId },
    { $set: { status: "INACTIVE" } },
    { new: true }
  );

  if (!updated) {
    const e = new Error("Product not found");
    e.statusCode = 404;
    throw e;
  }
  return updated;
}

/**
 * Public catalog query for "Price List"
 * Filters: search, category, suburb(optional), supplier(optional), active only
 */
async function publicCatalog({ search, category, supplierId, page = 1, limit = 20 }) {
  const q = { status: "ACTIVE" };
  if (category) q.category = category;
  if (supplierId) q.supplierId = supplierId;

  if (search) q.$text = { $search: search };

  const skip = (Number(page) - 1) * Number(limit);

  const [items, total] = await Promise.all([
    Product.find(q)
      .select("supplierId category title description images pricing stockTotal status createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(q),
  ]);

  return { items, total, page: Number(page), limit: Number(limit) };
}

/**
 * Supplier dashboard stats (matches UI cards):
 * - totalProducts
 * - totalStock
 * - availableToday (ledger-based)
 * - onHire (placeholder: 0 now; Step C will compute from bookings)
 */
async function supplierStats({ supplierId }) {
  const date = todayYYYYMMDD();

  const [totalProducts, stockAgg, ledgerAgg] = await Promise.all([
    Product.countDocuments({ supplierId }),
    Product.aggregate([
      { $match: { supplierId: new mongoose.Types.ObjectId(supplierId), status: "ACTIVE" } },
      { $group: { _id: null, totalStock: { $sum: "$stockTotal" } } },
    ]),
    InventoryLedger.aggregate([
      { $match: { supplierId: new mongoose.Types.ObjectId(supplierId), date } },
      {
        $group: {
          _id: null,
          availableToday: {
            $sum: {
              $max: [{ $subtract: ["$stockTotal", "$reservedQty"] }, 0],
            },
          },
        },
      },
    ]),
  ]);

  const totalStock = stockAgg?.[0]?.totalStock || 0;
  const availableToday = ledgerAgg?.[0]?.availableToday || totalStock; // fallback if no ledger rows yet

  return {
    totalProducts,
    totalStock,
    availableToday,
    onHire: 0, // Step C will compute from bookings
  };
}

module.exports = {
  createProduct,
  listSupplierProducts,
  getProductForSupplier,
  updateProduct,
  deleteProduct,
  publicCatalog,
  supplierStats,
};
