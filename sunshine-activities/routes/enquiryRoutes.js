// routes/enquiry.js
import express from "express";
import Enquiry from "../models/Enquiry.js";

const router = express.Router();

// --- Create a new enquiry ---
router.post("/", async (req, res) => {
  try {
    const { activityId, packageId, name, countryCode, phone } = req.body;

    if (!name || !countryCode || !phone) {
      return res.status(400).json({ message: "Name, countryCode, and phone are required" });
    }

    if (!activityId && !packageId) {
      return res.status(400).json({ message: "Either activityId or packageId is required" });
    }

    const enquiry = await Enquiry.create({
      activityId: activityId || undefined,
      packageId: packageId || undefined,
      name,
      countryCode,
      phone,
    });

    res.status(201).json(enquiry);
  } catch (err) {
    console.error("Error saving enquiry:", err);
    res.status(500).json({ message: "Error saving enquiry", error: err.message });
  }
});

// --- Get all enquiries ---
router.get("/", async (req, res) => {
  try {
    const enquiries = await Enquiry.find()
      .populate("activityId") // Populate activity details if present
      .populate("packageId")  // Populate package details if present
      .sort({ createdAt: -1 }); // Latest first
    res.json(enquiries);
  } catch (err) {
    console.error("Error fetching enquiries:", err);
    res.status(500).json({ message: "Error fetching enquiries", error: err.message });
  }
});

export default router;
