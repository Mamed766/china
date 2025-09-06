// routes/contactRoutes.js
const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");
const {
  createContactMessage,
  getContactMessages,
  getContactMessageById,
} = require("../controllers/contactController");

const adminAuth = require("../middlewares/adminAuth");

// Basit rate limit (IP başına dakikada en fazla 10 POST)
const contactPostLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

// Public: form gönderimi
router.post("/", contactPostLimiter, createContactMessage);

// Admin fetch (şimdilik public, sonra auth middleware ekleriz)
router.get("/", adminAuth, getContactMessages);
router.get("/:id", adminAuth, getContactMessageById);

module.exports = router;
