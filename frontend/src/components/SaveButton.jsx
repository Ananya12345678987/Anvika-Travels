import React from "react";
import { motion } from "framer-motion";
import { Bookmark } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function SaveButton({ diaryId, size = "md", floating = false, className = "" }) {
  const { savedIds, toggleSave } = useApp();
  const saved = savedIds.includes(diaryId);
  const iconSize = size === "lg" ? 20 : size === "sm" ? 15 : 17;

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSave(diaryId);
      }}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved" : "Save this diary"}
      className={`inline-flex items-center justify-center rounded-full transition-colors ${
        floating
          ? "w-9 h-9 bg-white/90 backdrop-blur-sm shadow-soft hover:bg-white"
          : "w-9 h-9 hover:bg-ink/5"
      } ${className}`}
    >
      <motion.span
        animate={saved ? { y: [0, -2, 0] } : { y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Bookmark
          size={iconSize}
          className={saved ? "fill-teal-500 stroke-teal-500" : "stroke-ink/70"}
          strokeWidth={1.8}
        />
      </motion.span>
    </motion.button>
  );
}
