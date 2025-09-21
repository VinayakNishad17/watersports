import Activity from "../models/Activity.js";
import Review from "../models/Review.js";

export const getActivityById = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      return res.status(404).json({ message: "Activity not found" });
    }

    // Fetch all reviews for this activity
    const reviews = await Review.find({ activity: activity._id }).sort({ createdAt: -1 });

    // Calculate average rating
    let averageRating = 0;
    if (reviews.length > 0) {
      averageRating =
        reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    }

    res.json({
      ...activity.toObject(),
      reviews,
      averageRating,
      reviewCount: reviews.length,
    });
  } catch (error) {
    console.error("Error fetching activity:", error);
    res.status(500).json({ message: "Server error" });
  }
};
