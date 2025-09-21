import mongoose from "mongoose";

const activitySchema = new mongoose.Schema({
  title: { type: String, required: true },
  shortDescription: String,
  description: String,
  price: Number,
  duration: String,
  category: String,
  images: [String],
});

// Virtual relation with Review
activitySchema.virtual("reviews", {
  ref: "Review",
  localField: "_id",
  foreignField: "activity",
});

activitySchema.set("toObject", { virtuals: true });
activitySchema.set("toJSON", { virtuals: true });

export default mongoose.model("Activity", activitySchema);
