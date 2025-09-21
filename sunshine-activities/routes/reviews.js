// routes/reviewRoutes.js
import express from "express";
import multer from "multer";
import { createReview, getReviews } from "../controllers/reviewController.js";

const router = express.Router();

// Multer setup for review images
const storage = multer.diskStorage({
  destination: "uploads/reviews/",
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Get reviews for activity or package
router.get("/:type/:id", getReviews); // /reviews/activity/:id OR /reviews/package/:id

// Create review
router.post("/", upload.single("image"), createReview);

export default router;
