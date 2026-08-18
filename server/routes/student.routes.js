import { Router } from "express";
import StudentProfile from "../models/StudentProfile.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(protect, requireRole("student"));

router.get("/profile", async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id });
  res.json(profile);
});

router.put("/profile", async (req, res) => {
  const allowed = [
    "name", "fatherName", "motherName", "mobile",
    "address", "city", "state", "admissionClass"
  ];

  const update = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) update[key] = req.body[key];
  }

  const profile = await StudentProfile.findOneAndUpdate(
    { user: req.user._id },
    { $set: update },
    { new: true, upsert: true, runValidators: true }
  );

  res.json(profile);
});

export default router;
