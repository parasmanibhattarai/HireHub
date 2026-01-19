const router = require("express").Router();
const { requireAuth } = require("../middlewares/auth");
const { requireRole } = require("../middlewares/rbac");
const { validate } = require("../middlewares/validate");
const { createBookingSchema, updateFulfillmentSchema, offHireSchema } = require("../validators/booking.validators");
const bookingController = require("../controllers/booking.controller");

// Customer
router.use(requireAuth);

router.post("/", requireRole("CUSTOMER"), validate(createBookingSchema), bookingController.create);
router.get("/mine", requireRole("CUSTOMER"), bookingController.myCustomerBookings);
router.post("/:id/cancel", requireRole("CUSTOMER"), bookingController.cancelByCustomer);
router.post("/:id/off-hire", requireRole("CUSTOMER"), validate(offHireSchema), bookingController.offHireByCustomer);

// Supplier activity
router.get("/supplier", requireRole("SUPPLIER_ADMIN", "ADMIN"), bookingController.supplierList);
router.patch("/supplier/:id/status", requireRole("SUPPLIER_ADMIN", "ADMIN"), validate(updateFulfillmentSchema), bookingController.supplierUpdateStatus);

module.exports = router;
