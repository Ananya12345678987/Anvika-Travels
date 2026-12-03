import mongoose from "mongoose";
import Comment from "../models/Comment.js";

export const getCommentsForDiary = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.diaryId)) return res.json([]);
  const comments = await Comment.find({ diary: req.params.diaryId })
    .populate("author", "name username avatar")
    .sort("createdAt");
  res.json(comments);
};

export const addComment = async (req, res) => {
  try {
    const text = req.body.text?.trim();
    if (!text) return res.status(400).json({ message: "Comment can't be empty" });
    if (!mongoose.isValidObjectId(req.params.diaryId)) {
      return res.status(404).json({ message: "Diary not found" });
    }
    const comment = await Comment.create({
      diary: req.params.diaryId,
      author: req.userId,
      text,
    });
    const populated = await comment.populate("author", "name username avatar");
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const toggleCommentLike = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.commentId)) {
    return res.status(404).json({ message: "Comment not found" });
  }
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) return res.status(404).json({ message: "Comment not found" });

  const alreadyLiked = comment.likes.includes(req.userId);
  alreadyLiked ? comment.likes.pull(req.userId) : comment.likes.push(req.userId);
  await comment.save();
  res.json({ likes: comment.likes.length, liked: !alreadyLiked });
};