const Stripe = require("stripe");
const Booking = require("../models/Booking");
const Payment = require("../models/Payment");
const Invoice = require("../models/Invoice");
const Counter = require("../models/Counter");
const { bookingNoFromNow } = require("../utils/id");
const { generateAndUploadInvoicePdf } = require("./invoicePdfPipeline.service");


const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

function invoiceNoFromNow(counter) {
  const d = new Date();
  return `INV-${d.getFullYear()}-${String(counter).padStart(6, "0")}`;
}

async function nextInvoiceNo(session) {
  const c = await Counter.findOneAndUpdate(
    { key: "invoice" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true, session }
  );
  return invoiceNoFromNow(c.seq);
}

async function createPaymentIntent({ customerId, bookingId }) {
  const booking = await Booking.findOne({ _id: bookingId, customerId });
  if (!booking) {
    const err = new Error("Booking not found");
    err.statusCode = 404;
    throw err;
  }

  // Decide amount: estimatedTotal for now (later finalTotal)
  const amount = booking.finalTotal ?? booking.estimatedTotal;

  const intent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // cents
    currency: "aud",
    metadata: { bookingId: booking._id.toString() },
    automatic_payment_methods: { enabled: true },
  });

  await Payment.create({
    bookingId: booking._id,
    amount,
    currency: "aud",
    status: "INITIATED",
    providerIntentId: intent.id,
  });

  return { clientSecret: intent.client_secret };
}

/**
 * Stripe webhook: payment_intent.succeeded
 * - mark Payment SUCCEEDED
 * - mark Booking paymentStatus PAID
 * - create Invoice (record) and attach to booking
 */
async function handleStripeWebhook({ rawBody, signature }) {
  const event = stripe.webhooks.constructEvent(
    rawBody,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET
  );

  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object;
    const bookingId = intent.metadata?.bookingId;
    if (!bookingId) return { ok: true };

    // Update payment
    const payment = await Payment.findOneAndUpdate(
      { providerIntentId: intent.id },
      { $set: { status: "SUCCEEDED", paidAt: new Date() } },
      { new: true }
    );

    // Update booking + create invoice if not exists
    const booking = await Booking.findById(bookingId);
    if (!booking) return { ok: true };

    booking.paymentStatus = "PAID";

    if (!booking.invoiceId) {
      const session = await Booking.startSession();
      session.startTransaction();
      try {
        const invoiceNo = await nextInvoiceNo(session);

        const total = booking.finalTotal ?? booking.estimatedTotal;
        const subtotal = Math.round(total / 1.1); // simple GST calc (adjust later)
        const gst = total - subtotal;

        const invoice = await Invoice.create([{
          invoiceNo,
          bookingId: booking._id,
          status: "PAID",
          lineItems: booking.items.map(it => ({
            label: it.titleSnapshot,
            qty: it.qty,
            unitPrice: it.pricingSnapshot.dailyRate,
            total: it.pricingSnapshot.dailyRate * it.qty,
          })),
          totals: { subtotal, gst, total },
          pdfUrl: null,
        }], { session });
        
// Attach invoice to booking
        booking.invoiceId = invoice[0]._id;
await booking.save({ session });

await session.commitTransaction();
session.endSession();

// Generate PDF + upload to S3 (outside transaction)
await generateAndUploadInvoicePdf(invoice[0]._id);

return { ok: true };
     

        await session.commitTransaction();
        session.endSession();
      } catch (e) {
        await session.abortTransaction();
        session.endSession();
        throw e;
      }
    } else {
      await booking.save();
    }
  }

  return { ok: true };
}

module.exports = { createPaymentIntent, handleStripeWebhook };
