const router = require("express").Router();
const { z } = require("zod");
const { requireAuth } = require("../middlewares/auth");
const { validate } = require("../middlewares/validate");
const userController = require("../controllers/user.controller");

const updateMeSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    phone: z.string().min(6).optional(),
  }),
});

router.patch("/me", requireAuth, validate(updateMeSchema), userController.updateMe);

module.exports = router;
