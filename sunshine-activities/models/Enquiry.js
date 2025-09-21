// models/Enquiry.js
import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    activityId: { type: mongoose.Schema.Types.ObjectId, ref: "Activity" },
    packageId: { type: mongoose.Schema.Types.ObjectId, ref: "Package" },
    name: { type: String, required: true },
    countryCode: { type: String, required: true },
    phone: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Enquiry", enquirySchema);
