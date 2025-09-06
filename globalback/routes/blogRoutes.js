const express = require("express");
const router = express.Router();
const upload = require("../utils/multer"); // <-- eklendi
const adminAuth = require("../middlewares/adminAuth");

const {
  getAllBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
} = require("../controllers/blogController");

// GET
router.get("/", getAllBlogs);
router.get("/:id", getBlogById);

// CREATE (multer)
router.post("/", adminAuth, upload.single("image"), createBlog);

// UPDATE (multer opsiyonel)
router.put("/:id", adminAuth, upload.single("image"), updateBlog);

// DELETE
router.delete("/:id", adminAuth, deleteBlog);

module.exports = router;
