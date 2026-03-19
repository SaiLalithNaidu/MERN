const express = require("express");
const router = express.Router();
const fs = require("fs");
const mongoose = require("mongoose");
const imageUpload = require("../middleware/imageUpload");
const Category = require("../models/categories");

const parseProductDetails = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value !== "string") {
    return [];
  }

  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return [];
  }

  try {
    const parsedValue = JSON.parse(trimmedValue);

    if (Array.isArray(parsedValue)) {
      return parsedValue.map((item) => String(item).trim()).filter(Boolean);
    }
  } catch (error) {
    // Fallback to comma-separated parsing.
  }

  return trimmedValue
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const buildCategoryResponse = (category) => ({
  id: category._id,
  category: category.category,
  description: category.description,
  price: category.price,
  rating: category.rating,
  productDetails: category.productDetails,
  filename: category.filename,
  originalName: category.originalName,
  mimeType: category.mimeType,
  size: category.size,
  url: category.url,
  uploadedAt: category.createdAt,
});

const removeUploadedFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

/**
 * ============================================
 * ROUTE 1: POST /api/categories/upload - UPLOAD CATEGORY IMAGE
 * ============================================
 * Purpose: Upload a category record with image and product details
 *
 * Request:
 * - Form-data with "image" file field
 * - Supported formats: jpeg, jpg, png, gif, webp
 * - Max file size: 5MB
 *
 * Response: Returns success message with category data
 */
router.post("/upload", imageUpload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    const { category, description, price, rating, productDetails } = req.body;
    const parsedProductDetails = parseProductDetails(productDetails);
    const parsedPrice = Number(price);
    const parsedRating = Number(rating);

    if (!category?.trim()) {
      removeUploadedFile(req.file.path);
      return res.status(400).json({ message: "category is required" });
    }

    if (!description?.trim()) {
      removeUploadedFile(req.file.path);
      return res.status(400).json({ message: "description is required" });
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      removeUploadedFile(req.file.path);
      return res.status(400).json({ message: "price must be a valid number" });
    }

    if (
      !Number.isFinite(parsedRating) ||
      parsedRating < 0 ||
      parsedRating > 5
    ) {
      removeUploadedFile(req.file.path);
      return res
        .status(400)
        .json({ message: "rating must be a number between 0 and 5" });
    }

    if (parsedProductDetails.length === 0) {
      removeUploadedFile(req.file.path);
      return res.status(400).json({
        message: "productDetails is required and must contain at least one item",
      });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    const categoryRecord = await Category.create({
      category: category.trim(),
      description: description.trim(),
      price: parsedPrice,
      rating: parsedRating,
      productDetails: parsedProductDetails,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      url: imageUrl,
    });

    res.status(201).json({
      message: "Category uploaded successfully",
      category: buildCategoryResponse(categoryRecord),
    });
  } catch (error) {
    removeUploadedFile(req.file?.path);

    res.status(500).json({ 
      message: error.message 
    });
  }
});

/**
 * ============================================
 * ROUTE 2: GET /api/categories/list - GET ALL CATEGORIES
 * ============================================
 * Purpose: Fetch list of all uploaded categories
 *
 * Response: Returns array of category records with image metadata and URLs
 */
router.get("/list", async (req, res) => {
  try {
    const categories = await Category.find()
      .sort({ createdAt: -1 })
      .select(
        "category description price rating productDetails filename originalName mimeType size url createdAt",
      )
      .lean();

    res.status(200).json({
      message: "Categories retrieved successfully",
      total: categories.length,
      categories: categories.map(buildCategoryResponse),
    });
  } catch (error) {
    res.status(500).json({ 
      message: error.message 
    });
  }
});

/**
 * ============================================
 * ROUTE 3: GET /api/categories/:filename - GET SINGLE CATEGORY INFO
 * ============================================
 * Purpose: Fetch a specific category by image filename
 *
 * Parameters:
 * - filename: Stored image filename
 *
 * Response: Returns category metadata including image URL and size
 */
router.get("/:filename", async (req, res) => {
  try {
    const category = await Category.findOne({ filename: req.params.filename })
      .select(
        "category description price rating productDetails filename originalName mimeType size url createdAt",
      )
      .lean();

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.status(200).json(buildCategoryResponse(category));
  } catch (error) {
    res.status(500).json({ 
      message: error.message 
    });
  }
});

/**
 * ============================================
 * ROUTE 4: DELETE /api/categories/:identifier - DELETE CATEGORY
 * ============================================
 * Purpose: Delete a category record from the database and remove its image file
 *
 * Parameters:
 * - identifier: MongoDB image id or stored filename
 *
 * Response: Returns success message with deleted category filename
 */
router.delete("/:identifier", async (req, res) => {
  try {
    const { identifier } = req.params;
    const filter = mongoose.isValidObjectId(identifier)
      ? { _id: identifier }
      : { filename: identifier };

    const category = await Category.findOneAndDelete(filter);

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    removeUploadedFile(category.path);

    res.status(200).json({
      message: "Category deleted successfully",
      filename: category.filename,
    });
  } catch (error) {
    res.status(500).json({ 
      message: error.message 
    });
  }
});

module.exports = router;
