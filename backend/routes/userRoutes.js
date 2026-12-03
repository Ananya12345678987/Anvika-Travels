import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getUserByUsername, toggleFollow, updateMe } from "../controllers/userController.js";

const router = express.Router();

router.put("/me", protect, updateMe);
router.post("/:id/follow", protect, toggleFollow);
router.get("/:username", getUserByUsername);

export default router;
