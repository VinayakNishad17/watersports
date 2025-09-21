import Activity from "../models/Activity.js";
import Review from "../models/Review.js";
import fs from "fs";
import path from "path";

const __dirname = path.resolve(); // project root

// helper: delete files safely
const deleteFiles = (files = []) => {
  files.forEach((imgPath) => {
    const fullPath = path.join(__dirname, imgPath);
    if (fs.existsSync(fullPath)) {
      fs.unlink(fullPath, (err) => {
        if (err) {
          console.error(`Failed to delete image: ${fullPath}`, err);
        } else {
          console.log(`Deleted image: ${fullPath}`);
        }
      });
    } else {
      console.warn(`Image not found on disk: ${fullPath}`);
    }
  });
};

// Get all activities
export const getActivities = async (req, res) => {
  try {
    const activities = await Activity.find();

    const withRatings = await Promise.all(
      activities.map(async (act) => {
        const reviews = await Review.find({ activity: act._id });
        const reviewCount = reviews.length;
        const avgRating =
          reviewCount > 0
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
            : 0;

        return {
          ...act.toObject(),
          avgRating,
          reviewCount,
        };
      })
    );

    res.json(withRatings);
  } catch (err) {
    res.status(500).json({ message: "Error fetching activities" });
  }
};

// Get activity by id
export const getActivityById = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id).lean();

    if (!activity) return res.status(404).json({ message: "Activity not found" });

    const reviews = await Review.find({ activity: activity._id });

    const reviewCount = reviews.length;
    const avgRating = reviewCount
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
      : 0;

    res.json({
      ...activity,
      reviews,
      avgRating,
      reviewCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create activity
export const createActivity = async (req, res) => {
  try {
    const { title, shortDescription, description, price, duration, category } = req.body;
    // store relative path without leading slash
    const images = req.files ? req.files.map((f) => `uploads/${f.filename}`) : [];

    const activity = new Activity({
      title,
      shortDescription,
      description,
      price,
      duration,
      category,
      images,
    });

    const saved = await activity.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error("Error in createActivity:", err);
    res.status(500).json({ message: err.message });
  }
};

// Update activity
export const updateActivity = async (req, res) => {
  try {
    const { id } = req.params;
    const newImages = req.files ? req.files.map((f) => `uploads/${f.filename}`) : null;

    const activity = await Activity.findById(id);
    if (!activity) return res.status(404).json({ message: "Activity not found" });

    let updatedData = { ...req.body };

    if (newImages && newImages.length > 0) {
      // delete old images only if new ones are uploaded
      if (activity.images && activity.images.length > 0) {
        activity.images.forEach((imgPath) => {
          const fullPath = path.join(__dirname, imgPath);
          if (fs.existsSync(fullPath)) {
            fs.unlink(fullPath, (err) => {
              if (err) {
                console.error(`Failed to delete old image: ${fullPath}`, err);
              } else {
                console.log(`Deleted old image: ${fullPath}`);
              }
            });
          }
        });
      }

      updatedData.images = newImages; // replace with new images
    } else {
      updatedData.images = activity.images; // keep old images
    }

    const updated = await Activity.findByIdAndUpdate(id, updatedData, {
      new: true,
      runValidators: true,
    });

    res.json(updated);
  } catch (err) {
    console.error("Error in updateActivity:", err);
    res.status(500).json({ message: err.message });
  }
};


// Delete activity
export const deleteActivity = async (req, res) => {
  try {
    const { id } = req.params;

    const activity = await Activity.findById(id);
    if (!activity) return res.status(404).json({ message: "Activity not found" });

    // Delete images from uploads folder
    if (activity.images && activity.images.length > 0) {
      deleteFiles(activity.images);
    }

    await Activity.findByIdAndDelete(id);
    await Review.deleteMany({ activity: id });

    res.json({ message: "Activity and related images deleted successfully" });
  } catch (err) {
    console.error("Error in deleteActivity:", err);
    res.status(500).json({ message: err.message });
  }
};
