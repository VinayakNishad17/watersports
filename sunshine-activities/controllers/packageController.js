import Package from "../models/Package.js";
import Review from "../models/Review.js";
import mongoose from "mongoose";

// Get all packages
export const getPackages = async (req, res) => {
  try {
    const packages = await Package.find().populate("activities", "title price images");

    const withRatings = await Promise.all(
      packages.map(async (pkg) => {
        const reviews = await Review.find({ package: pkg._id });
        const reviewCount = reviews.length;
        const avgRating =
          reviewCount > 0
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
            : 0;

        return {
          ...pkg.toObject(),
          avgRating,
          reviewCount,
        };
      })
    );

    res.json(withRatings);
  } catch (err) {
    res.status(500).json({ message: "Error fetching packages" });
  }
};

// Get single package by ID
export const getPackageById = async (req, res) => {
  try {
    const { id } = req.params;
    const pkg = await Package.findById(id)
      .populate("activities", "title price duration images")
      .lean();

    if (!pkg) return res.status(404).json({ message: "Package not found" });

    const reviews = await Review.find({ package: id }).lean();

    const stats = await Review.aggregate([
      { $match: { package: new mongoose.Types.ObjectId(id) } },
      {
        $group: {
          _id: "$package",
          avgRating: { $avg: "$rating" },
          reviewCount: { $sum: 1 },
        },
      },
    ]);

    const { avgRating = 0, reviewCount = 0 } = stats[0] || {};

    res.json({
      ...pkg,
      reviews,
      avgRating,
      reviewCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create new package
export const createPackage = async (req, res) => {
  try {
    const { name, description, price, duration, category, activities } = req.body;

    // Parse activities JSON if sent as string
    let parsedActivities = [];
    if (activities) {
      parsedActivities = Array.isArray(activities) ? activities : JSON.parse(activities);
    }

    // Handle uploaded images
    const images = req.files?.length
      ? req.files.map(file => `/uploads/${file.filename}`)
      : [];

    const newPackage = new Package({
      name,
      description,
      price,
      duration,
      category,
      activities: parsedActivities,
      images,
    });

    const saved = await newPackage.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error creating package", error: err.message });
  }
};

export const updatePackage = async (req, res) => {
  try {
    const { id } = req.params;
    let { name, description, price, duration, category, activities, existingImages } = req.body;

    // Parse activities safely
    if (activities) {
      try {
        activities = Array.isArray(activities) ? activities : JSON.parse(activities);
      } catch {
        activities = [];
      }
    }

    // Parse existing images safely
    if (existingImages) {
      try {
        existingImages = Array.isArray(existingImages) ? existingImages : JSON.parse(existingImages);
      } catch {
        existingImages = [];
      }
    }

    // Handle new uploads
    const newImages = req.files?.length
      ? req.files.map((f) => `/uploads/${f.filename}`)
      : [];

    // Merge old + new
    const images = [...(existingImages || []), ...newImages];

    const updated = await Package.findByIdAndUpdate(
      id,
      {
        name,
        description,
        price,
        duration,
        category,
        activities,
        images,
      },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Package not found" });

    res.json(updated);
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ message: "Error updating package", error: err.message });
  }
};



// ✅ Delete package
export const deletePackage = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("Deleting package ID:", id);

    const deleted = await Package.findByIdAndDelete(id);
    console.log("Deleted result:", deleted);

    if (!deleted) return res.status(404).json({ message: "Package not found" });

    res.json({ message: "Package deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting package" });
  }
};
