const router = require("express").Router();
const { requireAuth } = require("../middlewares/auth");
const { requireRole } = require("../middlewares/rbac");
const { validate } = require("../middlewares/validate");
const { createQuoteRequestSchema, respondQuoteSchema, quoteIdSchema } = require("../validators/quote.validators");
const quoteController = require("../controllers/quote.controller");

// Customer
router.post("/request", requireAuth, requireRole("CUSTOMER"), validate(createQuoteRequestSchema), quoteController.requestQuote);
router.get("/mine", requireAuth, requireRole("CUSTOMER"), quoteController.listMine);
router.post("/:id/accept", requireAuth, requireRole("CUSTOMER"), validate(quoteIdSchema), quoteController.accept);
router.post("/:id/decline", requireAuth, requireRole("CUSTOMER"), validate(quoteIdSchema), quoteController.decline);

// Admin dashboard
router.get("/", requireAuth, requireRole("ADMIN","SUPPLIER_ADMIN"), quoteController.listAll);
router.post("/:id/respond", requireAuth, requireRole("ADMIN"), validate(respondQuoteSchema), quoteController.respond);

module.exports = router;
