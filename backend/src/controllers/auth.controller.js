const authService = require("../services/auth.service");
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

async function register(req, res, next) {
  try {
    const { user, accessToken, refreshToken } = await authService.register(req.body);
    res.status(201).json({ success: true, user: publicUser(user), accessToken, refreshToken });
  } catch (e) { next(e); }
}

async function login(req, res, next) {
  try {
    const { user, accessToken, refreshToken } = await authService.login(req.body);
    res.json({ success: true, user: publicUser(user), accessToken, refreshToken });
  } catch (e) { next(e); }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    const tokens = await authService.refresh({ refreshToken });
    res.json({ success: true, ...tokens });
  } catch (e) { next(e); }
}

async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.sub);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, user: publicUser(user) });
  } catch (e) { next(e); }
}

async function logout(req, res, next) {
  try {
    await authService.logout(req.user.sub);
    res.json({ success: true });
  } catch (e) { next(e); }
}

module.exports = { register, login, refresh, me, logout };
