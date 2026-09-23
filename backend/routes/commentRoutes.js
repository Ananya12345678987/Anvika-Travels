import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getCommentsForDiary, addComment, toggleCommentLike } from "../controllers/commentController.js";

const router = express.Router();

router.get("/:diaryId", getCommentsForDiary);
router.post("/:diaryId", protect, addComment);
router.post("/like/:commentId", protect, toggleCommentLike);

export default router;