const router = require("express").Router();
const { requireAuth } = require("../middlewares/auth");
const { requireRole } = require("../middlewares/rbac");
const { validate } = require("../middlewares/validate");
const { createProductSchema, updateProductSchema } = require("../validators/product.validators");

const productController = require("../controllers/product.controller");

// Public catalog (Price List)
router.get("/catalog", productController.catalog);

// Supplier endpoints
router.use(requireAuth);
router.use(requireRole("SUPPLIER_ADMIN"));

router.get("/stats", productController.stats);
router.get("/mine", productController.listMine);
router.post("/", validate(createProductSchema), productController.create);
router.get("/:id", productController.getMine);
router.patch("/:id", validate(updateProductSchema), productController.update);
router.delete("/:id", productController.remove);

module.exports = router;
