import mongoose from "mongoose";

const packageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  duration: String, // optional (e.g., 3 days, 5 hours)
  category: String, // optional (e.g., adventure, family)
  activities: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Activity", // linking to Activity model
    },
  ],
  images: [String],
});

// Virtual relation with Review
packageSchema.virtual("reviews", {
  ref: "Review",
  localField: "_id",
  foreignField: "package",
});

packageSchema.set("toObject", { virtuals: true });
packageSchema.set("toJSON", { virtuals: true });

export default mongoose.model("Package", packageSchema);
