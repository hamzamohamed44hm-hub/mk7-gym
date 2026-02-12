const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ ok: false });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await User.findById(decoded.id);

    if (!admin || admin.role !== "admin")
      return res.status(403).json({ ok: false });

    req.admin = admin;
    next();
  } catch {
    res.status(401).json({ ok: false });
  }
};
