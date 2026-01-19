const bcrypt = require("bcrypt");
const User = require("../models/User");
const { signAccessToken, signRefreshToken, verifyRefresh } = require("../utils/tokens");
const Supplier = require("../models/Supplier");




async function register({ role, firstName, lastName, email, phone, password }) {
  const existing = await User.findOne({ email });
  if (existing) {
    const err = new Error("Email already registered");
    err.statusCode = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    role,
    firstName,
    lastName,
    email,
    phone,
    passwordHash,
  });

  /* If the user is a SUPPLIER_ADMIN, create a Supplier record */
 if (role === "SUPPLIER_ADMIN") {
  const supplier = await Supplier.create({
    businessName: `${firstName || "New"} Supplier`,
    abn: "PENDING",
    contact: {
      email,
      phone,
      name: `${firstName || ""} ${lastName || ""}`.trim(),
    },
  });

  user.supplierId = supplier._id;
    await user.save();
}

  const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role, supplierId: user.supplierId ? user.supplierId.toString() : null });
  const refreshToken = signRefreshToken({ sub: user._id.toString(), role: user.role });

  // store refresh token hash (revoke/rotate support)
  user.refreshTokenHash = await bcrypt.hash(refreshToken, 12);
  await user.save();

  return { user, accessToken, refreshToken };
}

async function login({ email, password, portal }) {
  const user = await User.findOne({ email });
  if (!user || !user.passwordHash) {
    const err = new Error("Invalid credentials");
    err.statusCode = 401;
    throw err;
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    const err = new Error("Invalid credentials");
    err.statusCode = 401;
    throw err;
  }

  if (portal === "CUSTOMER" && user.role !== "CUSTOMER") {
    const err = new Error("This account is not allowed in the customer portal");
    err.statusCode = 403;
    throw err;
  }
  if (portal === "SUPPLIER" && !["SUPPLIER_ADMIN", "SUPPLIER_STAFF"].includes(user.role)) {
    const err = new Error("This account is not allowed in the supplier portal");
    err.statusCode = 403;
    throw err;
  }

  const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role, supplierId: user.supplierId ? user.supplierId.toString() : null });
  const refreshToken = signRefreshToken({ sub: user._id.toString(), role: user.role });

  user.refreshTokenHash = await bcrypt.hash(refreshToken, 12);
  await user.save();

  return { user, accessToken, refreshToken };
}

async function refresh({ refreshToken }) {
  const payload = verifyRefresh(refreshToken); // throws if invalid
  const user = await User.findById(payload.sub);
  if (!user || !user.refreshTokenHash) {
    const err = new Error("Refresh token invalid");
    err.statusCode = 401;
    throw err;
  }

  const ok = await bcrypt.compare(refreshToken, user.refreshTokenHash);
  if (!ok) {
    const err = new Error("Refresh token invalid");
    err.statusCode = 401;
    throw err;
  }

  const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role , supplierId: user.supplierId ? user.supplierId.toString() : null });
  const newRefreshToken = signRefreshToken({ sub: user._id.toString(), role: user.role });

  user.refreshTokenHash = await bcrypt.hash(newRefreshToken, 12);
  await user.save();

  return { accessToken, refreshToken: newRefreshToken };
}

async function logout(userId) {
  await User.findByIdAndUpdate(userId, { refreshTokenHash: null });
  return true;
}

module.exports = { register, login, refresh, logout };
