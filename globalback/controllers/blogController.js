const path = require("path");
const fs = require("fs");
const Blog = require("../models/Blog"); // << modelinin fayl adı
const { ErrorHandler } = require("../utils/ErrorHandler");
const Joi = require("joi");

const createSchema = Joi.object({
  titleAZ: Joi.string().trim().required(),
  titleEN: Joi.string().trim().required(),
  titleCN: Joi.string().trim().required(),
  descriptionAZ: Joi.string().trim().required(),
  descriptionEN: Joi.string().trim().required(),
  descriptionCN: Joi.string().trim().required(),
  // image multer-dən gəlir (req.file.path), body-dən istəsəniz URL də qəbul etmək olar
  image: Joi.string().uri().optional(),
});

const updateSchema = Joi.object({
  titleAZ: Joi.string().trim(),
  titleEN: Joi.string().trim(),
  titleCN: Joi.string().trim(),
  descriptionAZ: Joi.string().trim(),
  descriptionEN: Joi.string().trim(),
  descriptionCN: Joi.string().trim(),
  image: Joi.string().uri(), // body ilə URL kimi göndərə bilərsən
}).min(1);

/* --------------------------- Helper: delImage --------------------------- */
/** Yalnız lokal `uploads/` içindəki faylları sil. URL-lərə toxunma. */
function deleteLocalImageIfSafe(imagePath) {
  if (!imagePath) return;

  // Əgər bu URL-dirsə, çıx
  if (/^https?:\/\//i.test(imagePath)) return;

  // Əgər yol absolute-dursa olduğu kimi yoxla, deyilsə uploads-a join et
  const isAbsolute = path.isAbsolute(imagePath);
  const uploadsDir = path.join(process.cwd(), "uploads");
  const absPath = isAbsolute
    ? imagePath
    : path.join(uploadsDir, path.basename(imagePath));

  // only delete if inside uploads dir (security)
  if (!absPath.startsWith(uploadsDir)) return;

  fs.unlink(absPath, (err) => {
    if (err) {
      console.error("Şəkil silinərkən xəta:", err.message);
    }
  });
}

/* ------------------------------- CONTROLLERS ------------------------------- */

// GET ALL (search + pagination; backwards compatible)
const getAllBlogs = async (req, res, next) => {
  try {
    const { page, limit, q } = req.query;

    const hasPagination =
      typeof limit !== "undefined" && String(limit).trim() !== "";
    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.max(parseInt(limit, 10) || 0, 0);

    const filter = {};
    if (q && String(q).trim()) {
      const regex = new RegExp(String(q).trim(), "i");
      filter.$or = [
        { titleAZ: regex },
        { titleEN: regex },
        { titleCN: regex }, // << CN də əlavə olundu
        { descriptionAZ: regex },
        { descriptionEN: regex },
        { descriptionCN: regex }, // << CN də əlavə olundu
      ];
    }

    if (hasPagination && limitNum > 0) {
      const total = await Blog.countDocuments(filter);
      const blogs = await Blog.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum);

      if (!blogs.length) {
        return next(new ErrorHandler("No blog posts found", 404));
      }

      return res.status(200).json({
        success: true,
        blogs,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      });
    } else {
      const blogs = await Blog.find(filter).sort({ createdAt: -1 });
      if (!blogs.length) {
        return next(new ErrorHandler("No blog posts found", 404));
      }
      return res.status(200).json({ success: true, blogs });
    }
  } catch (error) {
    next(error);
  }
};

// GET BY ID
const getBlogById = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return next(new ErrorHandler("Blog post not found", 404));
    }
    res.status(200).json({ success: true, blog });
  } catch (error) {
    next(new ErrorHandler("Invalid blog post ID", 400));
  }
};

// CREATE
const createBlog = async (req, res, next) => {
  try {
    // body-dən gələnləri yoxla
    const bodyToValidate = {
      ...req.body,
      // Əgər image URL kimi body ilə göndərmisənsə, bu saxlanacaq;
      // multer varsa, req.file.path üstünlük təşkil edəcək
      image: req.body.image,
    };
    const { error } = createSchema.validate(bodyToValidate);
    if (error) {
      return next(
        new ErrorHandler(error.details?.[0]?.message || "Validation error", 400)
      );
    }

    const {
      titleAZ,
      titleEN,
      titleCN,
      descriptionAZ,
      descriptionEN,
      descriptionCN,
    } = req.body;

    // Şəkil: multer yolu (üstünlük) ya da body.image URL
    const image = req.file?.path || req.body.image;
    if (!image) {
      return next(new ErrorHandler("Image is required", 400));
    }

    const newBlog = await Blog.create({
      titleAZ,
      titleEN,
      titleCN,
      descriptionAZ,
      descriptionEN,
      descriptionCN,
      image,
    });

    res.status(201).json({ success: true, blog: newBlog });
  } catch (error) {
    console.log("💥 Blog create error:", error);
    next(new ErrorHandler(error.message || "Create failed", 500));
  }
};

// UPDATE (partial)
const updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return next(new ErrorHandler("Blog post not found", 404));
    }

    // validasiya (ən azı 1 sahə)
    const bodyForValidation = {
      ...req.body,
      // image-i body ilə URL olaraq göndərə bilərsən
      image: req.body.image,
    };
    const { error } = updateSchema.validate(bodyForValidation);
    if (error) {
      return next(
        new ErrorHandler(error.details?.[0]?.message || "Validation error", 400)
      );
    }

    // Yeni şəkil gəlirsə (multer), köhnə lokal şəkli silmək istəyə bilərsən:
    let newImagePath = blog.image;
    if (req.file?.path) {
      // köhnəni sil (lokaldırsa)
      deleteLocalImageIfSafe(blog.image);
      newImagePath = req.file.path;
    } else if (req.body.image) {
      // URL ilə yenilənibsə, köhnə lokal faylı sil
      if (!/^https?:\/\//i.test(req.body.image)) {
        // əgər yeni də lokal yol deyilsə, köhnəni silmək istəmirsənsə bu hissəni dəyişə bilərsən
      }
      deleteLocalImageIfSafe(blog.image);
      newImagePath = req.body.image;
    }

    const updatedData = {
      titleAZ: req.body.titleAZ ?? blog.titleAZ,
      titleEN: req.body.titleEN ?? blog.titleEN,
      titleCN: req.body.titleCN ?? blog.titleCN,
      descriptionAZ: req.body.descriptionAZ ?? blog.descriptionAZ,
      descriptionEN: req.body.descriptionEN ?? blog.descriptionEN,
      descriptionCN: req.body.descriptionCN ?? blog.descriptionCN,
      image: newImagePath,
    };

    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
      updatedData,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({ success: true, blog: updatedBlog });
  } catch (error) {
    next(new ErrorHandler("Invalid blog post ID", 400));
  }
};

// DELETE
const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) {
      return next(new ErrorHandler("Blog post not found", 404));
    }

    // Yalnız lokaldırsa sil
    deleteLocalImageIfSafe(blog.image);

    res.status(200).json({
      success: true,
      message: "Blog post deleted successfully",
    });
  } catch (error) {
    next(new ErrorHandler("Invalid blog post ID", 400));
  }
};

module.exports = {
  getAllBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
};
