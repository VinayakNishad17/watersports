import express from "express";
import multer from "multer";
import {
  getPackages,
  getPackageById,
  createPackage,
  updatePackage,
  deletePackage,
} from "../controllers/packageController.js";

const router = express.Router();

// Multer setup for images
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Routes
router.get("/", getPackages); // Get all packages
router.get("/:id", getPackageById); // Get single package
router.post("/", upload.array("images", 5), createPackage); // Create package
router.put("/:id", upload.array("images", 5), updatePackage); // Update package
router.delete("/:id", deletePackage); // Delete package

export default router;
