const router = require("express").Router();
const { requireAuth } = require("../middlewares/auth");
const { requireRole } = require("../middlewares/rbac");
const Notification = require("../models/Notification");

router.get("/", requireAuth, requireRole("ADMIN"), async (req, res, next) => {
  try {
    const notifications = await Notification.find({ targetRole: "ADMIN" }).sort({ createdAt: -1 });
    res.json({ success: true, notifications });
  } catch (e) {
    next(e);
  }
});

router.patch("/:id/read", requireAuth, requireRole("ADMIN"), async (req, res, next) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { read: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ success: false, message: "Notification not found" });
    res.json({ success: true, notification });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
