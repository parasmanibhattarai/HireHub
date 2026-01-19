const Booking = require("../models/Booking");
const Invoice = require("../models/Invoice");
const Supplier = require("../models/Supplier");
const User = require("../models/User");

const { generateInvoicePdfBuffer } = require("./invoicePdf.service");
const { uploadBufferToS3 } = require("./s3.service");

function safeKey(s) {
  return String(s).replace(/[^a-zA-Z0-9-_./]/g, "_");
}

async function generateAndUploadInvoicePdf(invoiceId) {
  const invoice = await Invoice.findById(invoiceId);
  if (!invoice) {
    const e = new Error("Invoice not found");
    e.statusCode = 404;
    throw e;
  }

  // If already has pdfUrl, don’t regenerate unless you want to
  if (invoice.pdfUrl) return invoice;

  const booking = await Booking.findById(invoice.bookingId);
  if (!booking) throw new Error("Booking not found for invoice");

  const [supplier, customer] = await Promise.all([
    Supplier.findById(booking.supplierId),
    User.findById(booking.customerId),
  ]);

  const buffer = await generateInvoicePdfBuffer({ invoice, booking, supplier, customer });

  const key = `invoices/${safeKey(invoice.invoiceNo)}_${safeKey(booking.bookingNo)}.pdf`;

  const { url } = await uploadBufferToS3({
    key,
    buffer,
    contentType: "application/pdf",
  });

  invoice.pdfUrl = url;
  await invoice.save();

  return invoice;
}

module.exports = { generateAndUploadInvoicePdf };
