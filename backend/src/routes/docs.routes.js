const router = require("express").Router();
const swaggerUi = require("swagger-ui-express");
const openapi = require("../docs/openapi");

// Raw spec
router.get("/docs.json", (req, res) => res.json(openapi));

// Swagger UI
router.use("/docs", swaggerUi.serve);
router.get("/docs", swaggerUi.setup(openapi, {
  swaggerOptions: {
    persistAuthorization: true,
  },
}));

module.exports = router;
