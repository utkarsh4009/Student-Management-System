import mongoose from "mongoose";

const studentProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, trim: true },
    fatherName: { type: String, trim: true },
    motherName: { type: String, trim: true },
    mobile: { type: String, trim: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    admissionClass: {
      type: String,
      enum: ["LKG","UKG","1","2","3","4","5","6","7","8","9","10","11","12"]
    }
  },
  { timestamps: true }
);

export default mongoose.model("StudentProfile", studentProfileSchema);
