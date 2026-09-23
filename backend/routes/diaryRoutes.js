import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getDiaries, getDiaryById, createDiary, updateDiary, deleteDiary,
  getMyDiaries, toggleLike, toggleSave,
} from "../controllers/diaryController.js";

const router = express.Router();

router.get("/", getDiaries);
router.get("/mine", protect, getMyDiaries);
router.get("/:id", getDiaryById);
router.post("/", protect, createDiary);
router.put("/:id", protect, updateDiary);
router.delete("/:id", protect, deleteDiary);
router.post("/:id/like", protect, toggleLike);
router.post("/:id/save", protect, toggleSave);

export default router;