import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import SaveButton from "./SaveButton";
import LikeButton from "./LikeButton";
import { getUserById, currentUser } from "../data/users";

export default function DiaryCard({ diary, index = 0 }) {
  const author = getUserById(diary.authorId) || currentUser;
  const height = diary.coverHeight || 320;
const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&auto=format&fit=crop";
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.3), ease: [0.16, 1, 0.3, 1] }}
      className="break-inside-avoid mb-5 group"
    >
      <Link to={`/diary/${diary.id}`} className="block">
        <div
          className="relative rounded-2xl overflow-hidden bg-line shadow-soft transition-shadow duration-300 group-hover:shadow-lift"
          style={{ aspectRatio: `4 / ${height / 100}` }}
        >
          <img
  src={diary.coverImage}
  alt={diary.title}
  loading="lazy"
  onError={(e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_IMG;
  }}
  className="absolute inset-0 w-full h-full object-cover ..."
/>
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <div className="absolute top-3 right-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            <SaveButton diaryId={diary.id} floating />
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-4 text-white translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <div className="flex items-center gap-1.5 text-xs text-white/90 mb-1">
              <MapPin size={12} />
              <span>{diary.destination}, {diary.country}</span>
            </div>
            <p className="text-sm leading-snug line-clamp-2 italic">&ldquo;{diary.excerpt}&rdquo;</p>
          </div>
        </div>
      </Link>

      <div className="pt-3 px-0.5">
        <Link to={`/diary/${diary.id}`}>
          <h3 className="font-display text-lg text-ink leading-snug group-hover:text-teal-600 transition-colors">
            {diary.title}
          </h3>
        </Link>
        <div className="flex items-center justify-between mt-2">
          <Link to={`/profile/${author.username}`} className="flex items-center gap-2 min-w-0">
            <img src={author.avatar} alt={author.name} className="w-6 h-6 rounded-full object-cover" />
            <span className="text-xs text-muted truncate">by {author.name}</span>
          </Link>
          <LikeButton diaryId={diary.id} baseLikes={diary.likes} size="sm" />
        </div>
      </div>
    </motion.article>
  );
}
