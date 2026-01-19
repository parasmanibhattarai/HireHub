const User = require("../models/User");

function publicUser(u) {
  return {
    id: u._id,
    role: u.role,
    firstName: u.firstName,
    lastName: u.lastName,
    email: u.email,
    phone: u.phone,
    supplierId: u.supplierId,
    status: u.status,
    createdAt: u.createdAt,
  };
}

async function updateMe(req, res, next) {
  try {
    const { firstName, lastName, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.sub,
      { firstName, lastName, phone },
      { new: true }
    );
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, user: publicUser(user) });
  } catch (e) {
    next(e);
  }
}

module.exports = { updateMe };
