const jwt = require("jsonwebtoken");
const { ErrorHandler } = require("../utils/ErrorHandler");

const { JWTPRIVATEKEY = "changeme" } = process.env;

/** Admin qoruma middleware-i: cookie və ya Authorization: Bearer */
module.exports = function adminAuth(req, _res, next) {
  try {
    const bearer = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : null;

    const token = req.cookies?.adminToken || bearer;
    if (!token) return next(new ErrorHandler("Unauthorized", 401));

    const decoded = jwt.verify(token, JWTPRIVATEKEY);
    if (decoded.role !== "admin") {
      return next(new ErrorHandler("Forbidden", 403));
    }

    req.admin = {
      email: decoded.email,
      role: decoded.role,
      iat: decoded.iat,
      exp: decoded.exp,
    };
    next();
  } catch (err) {
    return next(new ErrorHandler("Unauthorized", 401));
  }
};
