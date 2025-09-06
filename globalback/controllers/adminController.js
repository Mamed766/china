// controllers/adminAuthController.js (veya neredeyse)
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const Joi = require("joi");
const { ErrorHandler } = require("../utils/ErrorHandler");

const {
  JWTPRIVATEKEY = "changeme",
  ADMIN_EMAIL,
  ADMIN_PASSWORD_HASH,
  ADMIN_TOKEN_EXPIRES = "7d",
  NODE_ENV,
} = process.env;

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(4).required(),
});

function signAdminToken(email) {
  return jwt.sign({ role: "admin", email }, JWTPRIVATEKEY, {
    expiresIn: ADMIN_TOKEN_EXPIRES,
  });
}

/** POST /api/admin/login */
exports.loginAdmin = async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) return next(new ErrorHandler(error.details?.[0]?.message, 400));

    if (!ADMIN_EMAIL || !ADMIN_PASSWORD_HASH) {
      return next(new ErrorHandler("Admin credentials are not set", 500));
    }

    const { email, password } = value;
    if (email !== ADMIN_EMAIL) {
      return next(new ErrorHandler("Invalid email or password", 401));
    }

    const ok = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
    if (!ok) return next(new ErrorHandler("Invalid email or password", 401));

    const token = signAdminToken(email);

    // HTTPS mi? (nginx arkasında isen X-Forwarded-Proto'ya bak)
    const isHttps =
      req.secure || (req.headers["x-forwarded-proto"] || "").includes("https");

    const cookieOptions = {
      httpOnly: true,
      secure: isHttps, // HTTP'de false, HTTPS'te true
      sameSite: isHttps ? "none" : "lax",
      domain: ".globalchina.az", // tek domain kullanıyorsun, uygun
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 gün
    };

    return res
      .cookie("adminToken", token, cookieOptions)
      .status(200)
      .json({ success: true, message: "Logged in", token });
  } catch (err) {
    next(err);
  }
};

/** POST /api/admin/logout */
exports.logoutAdmin = async (_req, res) => {
  res
    .clearCookie("adminToken", { path: "/", domain: ".globalchina.az" })
    .status(200)
    .json({ success: true, message: "Logged out" });
};

/** GET /api/admin/me (protected) */
exports.getAdminMe = async (req, res) => {
  res.status(200).json({ success: true, admin: req.admin });
};
