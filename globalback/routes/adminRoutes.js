const express = require("express");
const router = express.Router();

const {
  loginAdmin,
  logoutAdmin,
  getAdminMe,
} = require("../controllers/adminController");
const adminAuth = require("../middlewares/adminAuth");

// Auth
router.post("/login", loginAdmin);
router.post("/logout", logoutAdmin);

// Protected example
router.get("/me", adminAuth, getAdminMe);

// Buraya digər admin-only resursları əlavə edə bilərsən:
// router.get("/stats", adminAuth, controller.getStats);
// router.post("/blogs/:id/publish", adminAuth, controller.publishBlog);

module.exports = router;
