import { Router } from "express";
import StudentProfile from "../models/StudentProfile.js";
import User from "../models/User.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = Router();
router.use(protect, requireRole("principal"));

router.get("/students", async (_req, res) => {
  const students = await StudentProfile.find()
    .populate("user", "email")
    .sort({ createdAt: -1 });
  res.json(students);
});

router.get("/stats", async (_req, res) => {
  const rows = await StudentProfile.aggregate([
    { $match: { admissionClass: { $exists: true, $ne: null } } },
    { $group: { _id: "$admissionClass", count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);

  const total = await StudentProfile.countDocuments();
  res.json({ total, byClass: rows.map((r) => ({ class: r._id, count: r.count })) });
});

router.put("/students/:id", async (req, res) => {
  const allowed = [
    "name", "fatherName", "motherName", "mobile",
    "address", "city", "state", "admissionClass"
  ];
  const update = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) update[key] = req.body[key];
  }

  const student = await StudentProfile.findByIdAndUpdate(
    req.params.id,
    { $set: update },
    { new: true, runValidators: true }
  ).populate("user", "email");

  if (!student) return res.status(404).json({ message: "Student not found" });
  res.json(student);
});

router.delete("/students/:id", async (req, res) => {
  const student = await StudentProfile.findById(req.params.id);
  if (!student) return res.status(404).json({ message: "Student not found" });

  await User.findByIdAndDelete(student.user);
  await student.deleteOne();

  res.json({ message: "Student deleted" });
});

export default router;
