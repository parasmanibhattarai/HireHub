const router = require("express").Router();
const { requireAuth } = require("../middlewares/auth");
const { requireRole } = require("../middlewares/rbac");
const supplierController = require("../controllers/supplier.controller");

router.use(requireAuth);
router.use(requireRole("SUPPLIER_ADMIN"));

router.get("/me", supplierController.getMySupplier);
router.patch("/me/business", supplierController.updateBusinessInfo);
router.patch("/me/contact", supplierController.updateContact);
router.patch("/me/address", supplierController.updateAddress);
router.patch("/me/billing", supplierController.updateBilling);
router.patch("/me/notifications", supplierController.updateNotifications);

module.exports = router;
