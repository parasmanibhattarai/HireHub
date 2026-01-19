const Booking = require("../models/Booking");
const Invoice = require("../models/Invoice");
const { generateAndUploadInvoicePdf } = require("../services/invoicePdfPipeline.service");

async function generatePdfForBooking(req, res, next) {
  try {
    const bookingId = req.params.bookingId;

    // customer OR supplier can request (verify ownership)
    const booking = await Booking.findById(bookingId);
    if (!booking || !booking.invoiceId) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    const isCustomerOwner = booking.customerId.toString() === req.user.sub;
    const isSupplierOwner = req.user.supplierId && booking.supplierId.toString() === req.user.supplierId;

    if (!isCustomerOwner && !isSupplierOwner) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const invoice = await generateAndUploadInvoicePdf(booking.invoiceId);
    res.json({ success: true, invoice });
  } catch (e) {
    next(e);
  }
}

module.exports = { generatePdfForBooking };
