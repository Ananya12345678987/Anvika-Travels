import mongoose from "mongoose";
import User from "../models/User.js";
import Diary from "../models/Diary.js";

const EDITABLE_PROFILE_FIELDS = ["name", "bio", "location", "avatar", "banner"];

export const getUserByUsername = async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() }).select(
    "-password -email"
  );
  if (!user) return res.status(404).json({ message: "Traveler not found" });

  const [followers, stories] = await Promise.all([
    User.countDocuments({ following: user._id }),
    Diary.countDocuments({ author: user._id, status: "published" }),
  ]);

  res.json({
    ...user.toObject(),
    followers: followers + (user.baseFollowers || 0),
    followingCount: user.following.length,
    stories,
  });
};

export const toggleFollow = async (req, res) => {
  const targetId = req.params.id;
  if (!mongoose.isValidObjectId(targetId)) return res.status(404).json({ message: "Traveler not found" });
  if (targetId === req.userId) return res.status(400).json({ message: "You can't follow yourself" });

  const target = await User.findById(targetId);
  if (!target) return res.status(404).json({ message: "Traveler not found" });

  const me = await User.findById(req.userId);
  const already = me.following.some((id) => id.toString() === targetId);
  if (already) me.following.pull(targetId);
  else me.following.push(targetId);
  await me.save();

  res.json({ following: !already });
};

export const updateMe = async (req, res) => {
  const updates = Object.fromEntries(
    EDITABLE_PROFILE_FIELDS.filter((k) => req.body[k] !== undefined).map((k) => [k, req.body[k]])
  );
  if (updates.name !== undefined && !updates.name.trim()) {
    return res.status(400).json({ message: "Name can't be empty" });
  }
  const user = await User.findByIdAndUpdate(req.userId, updates, { new: true }).select("-password");
  res.json(user);
};
