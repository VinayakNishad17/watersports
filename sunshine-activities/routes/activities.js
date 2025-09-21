import express from "express";
import multer from "multer";
import mongoose from "mongoose";
import Activity from "../models/Activity.js";
import Review from "../models/Review.js";
import { 
  getActivities, 
  createActivity, 
  updateActivity, 
  deleteActivity 
} from "../controllers/activityController.js";

const router = express.Router();


// Multer for activity image upload
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Get all activities
router.get("/", getActivities);

// Get single activity by id
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const activity = await Activity.findById(id).lean();
    if (!activity) return res.status(404).json({ message: "Activity not found" });

    const reviews = await Review.find({ activity: id }).lean();

    const stats = await Review.aggregate([
      { $match: { activity: new mongoose.Types.ObjectId(id) } },
      {
        $group: {
          _id: "$activity",
          avgRating: { $avg: "$rating" },
          reviewCount: { $sum: 1 },
        },
      },
    ]);

    const { avgRating = 0, reviewCount = 0 } = stats[0] || {};

    res.json({
      ...activity,
      avgRating,
      reviewCount,
      reviews,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create
router.post("/", upload.array("images", 1), createActivity);

// Update
router.put("/:id", upload.array("images", 1), updateActivity);

// Delete
router.delete("/:id", deleteActivity);

export default router;
