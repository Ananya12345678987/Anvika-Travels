import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Single file, e.g. cover image — field name must be "image"
router.post("/single", protect, upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  res.json({ url: `/uploads/${req.file.filename}` });
});

// Multiple files, e.g. day photos — field name must be "images"
router.post("/multiple", protect, upload.array("images", 10), (req, res) => {
  if (!req.files?.length) return res.status(400).json({ message: "No files uploaded" });
  const urls = req.files.map((f) => `/uploads/${f.filename}`);
  res.json({ urls });
});

export default router;