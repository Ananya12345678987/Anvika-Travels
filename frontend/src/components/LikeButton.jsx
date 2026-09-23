import React from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useApp } from "../context/AppContext";
import { formatCompactNumber } from "../utils/format";

export default function LikeButton({ diaryId, baseLikes = 0, showCount = true, size = "md", className = "" }) {
  const { likedIds, toggleLike } = useApp();
  const liked = likedIds.includes(diaryId);
  const count = baseLikes + (liked ? 1 : 0);
  const iconSize = size === "lg" ? 22 : size === "sm" ? 15 : 18;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleLike(diaryId);
      }}
      aria-pressed={liked}
      aria-label={liked ? "Unlike this diary" : "Like this diary"}
      className={`inline-flex items-center gap-1.5 group/like ${className}`}
    >
      <motion.span
        whileTap={{ scale: 0.8 }}
        animate={liked ? { scale: [1, 1.35, 1] } : { scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={`inline-flex items-center justify-center rounded-full ${
          size === "lg" ? "w-11 h-11 bg-white shadow-soft" : ""
        }`}
      >
        <Heart
          size={iconSize}
          className={liked ? "fill-clay-500 stroke-clay-500" : "stroke-current group-hover/like:stroke-clay-500"}
          strokeWidth={1.8}
        />
      </motion.span>
      {showCount && <span className="text-sm tabular-nums">{formatCompactNumber(count)}</span>}
    </button>
  );
}
