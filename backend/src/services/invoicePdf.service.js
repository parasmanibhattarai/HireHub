const PDFDocument = require("pdfkit");

/**
 * Generate a simple invoice PDF Buffer.
 * Accepts objects: { invoice, booking, supplier, customer }
 * Returns Promise<Buffer>
 */
function generateInvoicePdfBuffer({ invoice, booking, supplier, customer }) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 40 });
      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err) => reject(err));

      // Header
      doc.fontSize(20).text("Invoice", { align: "left" });
      doc.moveDown(0.5);

      // Invoice meta
      doc.fontSize(10);
      doc.text(`Invoice No: ${invoice.invoiceNo}`);
      doc.text(`Status: ${invoice.status}`);
      doc.text(`Date: ${invoice.createdAt ? new Date(invoice.createdAt).toLocaleString() : new Date().toLocaleString()}`);
      doc.moveDown(0.5);

      // Supplier
      if (supplier) {
        doc.fontSize(12).text("Supplier:", { underline: true });
        doc.fontSize(10).text(supplier.businessName || "");
        if (supplier.contact) {
          if (supplier.contact.name) doc.text(supplier.contact.name);
          if (supplier.contact.email) doc.text(supplier.contact.email);
          if (supplier.contact.phone) doc.text(supplier.contact.phone);
        }
        doc.moveDown(0.5);
      }

      // Customer
      if (customer) {
        doc.fontSize(12).text("Customer:", { underline: true });
        doc.fontSize(10).text(customer.firstName ? `${customer.firstName} ${customer.lastName || ""}`.trim() : (customer.email || ""));
        if (customer.phone) doc.text(customer.phone);
        if (customer.email) doc.text(customer.email);
        doc.moveDown(0.5);
      }

      // Booking info
      if (booking) {
        doc.fontSize(12).text("Booking:", { underline: true });
        doc.fontSize(10).text(`Booking No: ${booking.bookingNo || booking._id}`);
        doc.text(`Payment Status: ${booking.paymentStatus || "N/A"}`);
        doc.moveDown(0.5);
      }

      // Line items
      doc.fontSize(12).text("Line Items:", { underline: true });
      doc.moveDown(0.25);
      const items = invoice.lineItems || [];
      if (items.length === 0) {
        doc.fontSize(10).text("No line items");
      } else {
        items.forEach((it, idx) => {
          doc.fontSize(10).text(`${idx + 1}. ${it.label} — qty: ${it.qty || 1} — unit: ${it.unitPrice ?? ""} — total: ${it.total ?? ""}`);
        });
      }
      doc.moveDown(0.5);

      // Totals
      doc.fontSize(12).text("Totals:", { underline: true });
      const totals = invoice.totals || {};
      doc.fontSize(10).text(`Subtotal: ${totals.subtotal ?? 0}`);
      doc.text(`GST: ${totals.gst ?? 0}`);
      doc.text(`Total: ${totals.total ?? 0}`);

      doc.moveDown(1);
      doc.fontSize(9).text("This is a system-generated invoice.", { align: "center" });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { generateInvoicePdfBuffer };
