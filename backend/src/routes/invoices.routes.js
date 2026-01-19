const router = require("express").Router();
const { requireAuth } = require("../middlewares/auth");
const { requireRole } = require("../middlewares/rbac");
const Invoice = require("../models/Invoice");
const Booking = require("../models/Booking");
const invoiceController = require("../controllers/invoice.controller");

// Customer: get invoice for their booking
router.get("/booking/:bookingId", requireAuth, requireRole("CUSTOMER"), async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.bookingId, customerId: req.user.sub });
    if (!booking || !booking.invoiceId) return res.status(404).json({ success: false, message: "Invoice not found" });

    const invoice = await Invoice.findById(booking.invoiceId);
    res.json({ success: true, invoice });
  } catch (e) { next(e); }
});

// Supplier: get invoice for their booking
router.get("/supplier/booking/:bookingId", requireAuth, requireRole("SUPPLIER_ADMIN"), async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.bookingId, supplierId: req.user.supplierId });
    if (!booking || !booking.invoiceId) return res.status(404).json({ success: false, message: "Invoice not found" });

    const invoice = await Invoice.findById(booking.invoiceId);
    res.json({ success: true, invoice });
  } catch (e) { next(e); }
});

// Generate PDF for booking invoice
router.post("/booking/:bookingId/generate-pdf", requireAuth, invoiceController.generatePdfForBooking);

module.exports = router;
