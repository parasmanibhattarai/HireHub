const router = require("express").Router();
const express = require("express");
const { requireAuth } = require("../middlewares/auth");
const { requireRole } = require("../middlewares/rbac");
const paymentService = require("../services/payment.service");

// Create Payment Intent (customer)
router.post("/create-intent", requireAuth, requireRole("CUSTOMER"), async (req, res, next) => {
  try {
    const { bookingId } = req.body;
    const result = await paymentService.createPaymentIntent({ customerId: req.user.sub, bookingId });
    res.json({ success: true, ...result });
  } catch (e) {
    next(e);
  }
});

// Stripe Webhook (raw body)
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res, next) => {
    try {
      const signature = req.headers["stripe-signature"];
      const result = await paymentService.handleStripeWebhook({
        rawBody: req.body,
        signature,
      });
      res.json(result);
    } catch (e) {
      // Stripe expects 400 on signature fail
      res.status(400).send(`Webhook Error: ${e.message}`);
    }
  }
);

module.exports = router;
