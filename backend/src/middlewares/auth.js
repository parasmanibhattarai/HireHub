const { verifyAccess } = require("../utils/tokens");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) return res.status(401).json({ success: false, message: "Missing token" });

  try {
    req.user = verifyAccess(token);
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid/expired token" });
  }
}

module.exports = { requireAuth };
