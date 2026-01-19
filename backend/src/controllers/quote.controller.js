const Quote = require("../models/Quote");
const Product = require("../models/Product");
const Notification = require("../models/Notification");

async function requestQuote(req, res, next) {
  try {
    const { productId, note } = req.body;
    const product = await Product.findOne({ _id: productId, status: "ACTIVE" });
    if (!product) return res.status(404).json({ success: false, message: "Product not found/active" });

    const quote = await Quote.create({
      customerId: req.user.sub,
      productId: product._id,
      supplierId: product.supplierId,
      category: product.category,
      requestedNote: note,
      status: "REQUESTED",
    });

    await Notification.create({
      type: "QUOTE_REQUESTED",
      message: `New quote requested for ${product.title}`,
      quoteId: quote._id,
      targetRole: "ADMIN",
    });

    res.status(201).json({ success: true, quote, notifiedAdmin: true });
  } catch (e) {
    next(e);
  }
}

async function listMine(req, res, next) {
  try {
    const quotes = await Quote.find({ customerId: req.user.sub })
      .populate("productId", "title category")
      .populate("supplierId", "businessName")
      .sort({ createdAt: -1 });
    res.json({ success: true, quotes });
  } catch (e) {
    next(e);
  }
}

async function listAll(req, res, next) {
  try {
    const q = {};
    if (req.query.status) q.status = req.query.status;
    const quotes = await Quote.find(q)
      .populate("productId", "title category")
      .populate("supplierId", "businessName")
      .populate("customerId", "firstName lastName email")
      .sort({ createdAt: -1 });
    res.json({ success: true, quotes });
  } catch (e) {
    next(e);
  }
}

async function respond(req, res, next) {
  try {
    const { estimatedPricing, imageUrl, adminNotes } = req.body;
    const quote = await Quote.findById(req.params.id);
    if (!quote) return res.status(404).json({ success: false, message: "Quote not found" });
    if (quote.status !== "REQUESTED") return res.status(400).json({ success: false, message: "Quote already responded" });

    quote.estimatedPricing = estimatedPricing;
    quote.imageUrl = imageUrl;
    quote.adminNotes = adminNotes;
    quote.status = "QUOTED";
    quote.respondedAt = new Date();
    await quote.save();

    res.json({ success: true, quote });
  } catch (e) {
    next(e);
  }
}

async function accept(req, res, next) {
  try {
    const quote = await Quote.findOne({ _id: req.params.id, customerId: req.user.sub });
    if (!quote) return res.status(404).json({ success: false, message: "Quote not found" });
    if (quote.status !== "QUOTED") return res.status(400).json({ success: false, message: "Only quoted quotes can be accepted" });

    quote.status = "ACCEPTED";
    quote.acceptedAt = new Date();
    await quote.save();

    res.json({ success: true, quote });
  } catch (e) {
    next(e);
  }
}

async function decline(req, res, next) {
  try {
    const quote = await Quote.findOne({ _id: req.params.id, customerId: req.user.sub });
    if (!quote) return res.status(404).json({ success: false, message: "Quote not found" });
    if (!["QUOTED", "REQUESTED"].includes(quote.status)) return res.status(400).json({ success: false, message: "Cannot decline at this stage" });

    quote.status = "DECLINED";
    quote.declinedAt = new Date();
    await quote.save();

    res.json({ success: true, quote });
  } catch (e) {
    next(e);
  }
}

module.exports = { requestQuote, listMine, listAll, respond, accept, decline };
