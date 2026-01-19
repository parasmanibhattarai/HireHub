const router = require("express").Router();
const { z } = require("zod");
const { validate } = require("../middlewares/validate");
const { authLimiter } = require("../middlewares/rateLimit");
const { requireAuth } = require("../middlewares/auth");
const authController = require("../controllers/auth.controller");

const registerSchema = z.object({
  body: z.object({
    role: z.enum(["CUSTOMER", "SUPPLIER_ADMIN", "ADMIN"]).default("CUSTOMER"),
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    email: z.string().email(),
    phone: z.string().min(6).optional(),
    password: z.string().min(8),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8),
    portal: z.enum(["CUSTOMER", "SUPPLIER"]).optional(),
  }),
});

const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(20),
  }),
});

router.post("/register", authLimiter, validate(registerSchema), authController.register);
router.post("/login", authLimiter, validate(loginSchema), authController.login);
router.post("/refresh", validate(refreshSchema), authController.refresh);

router.get("/me", requireAuth, authController.me);
router.post("/logout", requireAuth, authController.logout);

module.exports = router;
