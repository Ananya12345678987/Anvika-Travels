import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, Heart, Bookmark, Pencil, Trash2, PenLine, BookOpen } from "lucide-react";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import { useApp } from "../context/AppContext";
import { formatCompactNumber, formatDate } from "../utils/format";

function Row({ diary, onDelete }) {
  const navigate = useNavigate();
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="flex flex-col sm:flex-row gap-4 sm:items-center bg-white border border-line rounded-2xl p-4"
    >
      <img
        src={diary.coverImage}
        alt={diary.title}
        className="w-full sm:w-28 h-36 sm:h-20 rounded-xl object-cover shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="font-display text-lg text-ink truncate">{diary.title}</p>
        <p className="text-xs text-muted mt-0.5">
          {diary.destination} · {formatDate(diary.publishedAt || diary.updatedAt)}
        </p>
        <div className="flex items-center gap-4 mt-2 text-xs text-muted">
          <span className="flex items-center gap-1"><Eye size={12} /> {formatCompactNumber(diary.views || 0)}</span>
          <span className="flex items-center gap-1"><Heart size={12} /> {formatCompactNumber(diary.likesTotal || 0)}</span>
          <span className="flex items-center gap-1"><Bookmark size={12} /> {formatCompactNumber(diary.savesTotal || 0)}</span>
          <span className={`px-2 py-0.5 rounded-full ${diary.status === "published" ? "bg-teal-50 text-teal-700" : "bg-amber-50 text-amber-600"}`}>
            {diary.status === "published" ? "Published" : "Draft"}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => navigate(`/diary/${diary.id}`)}
          className="w-9 h-9 rounded-full border border-line flex items-center justify-center hover:border-teal-400"
          aria-label="View diary"
        >
          <Eye size={15} />
        </button>
        <button
          onClick={() => navigate(`/create?edit=${diary.id}`)}
          className="w-9 h-9 rounded-full border border-line flex items-center justify-center hover:border-teal-400"
          aria-label="Edit diary"
        >
          <Pencil size={15} />
        </button>
        <button
          onClick={() => onDelete(diary.id)}
          className="w-9 h-9 rounded-full border border-line flex items-center justify-center hover:border-clay-500 hover:text-clay-500"
          aria-label="Delete diary"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </motion.div>
  );
}

export default function MyDiaries() {
  const { myDiaries, deleteDiary, showToast } = useApp();
  const [tab, setTab] = useState("published");
  const [pendingDelete, setPendingDelete] = useState(null);

  const list = myDiaries.filter((d) => d.status === tab);

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-14">
      <h1 className="font-display text-4xl text-ink">My Diaries</h1>
      <p className="text-muted mt-2 mb-8">Everything you've written, published or still in progress.</p>

      <div className="flex items-center gap-2 mb-7 border-b border-line">
        {["published", "draft"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t ? "border-teal-600 text-teal-600" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t === "published" ? "Published" : "Drafts"}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Your next adventure is waiting to be written."
          text={tab === "published" ? "You haven't published a story yet." : "No drafts saved right now."}
          action={
            <Button as={Link} to="/create" variant="amber">
              <PenLine size={15} /> Write Your Story
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {list.map((d) => (
            <Row diary={d} key={d.id} onDelete={setPendingDelete} />
          ))}
        </div>
      )}

      {pendingDelete && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setPendingDelete(null)} />
          <div className="relative bg-white rounded-2xl shadow-lift p-6 max-w-sm w-full">
            <h3 className="font-display text-xl mb-2">Delete this diary?</h3>
            <p className="text-sm text-muted mb-6">This can't be undone. The story will be removed for good.</p>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setPendingDelete(null)}>Cancel</Button>
              <Button
                variant="primary"
                className="!bg-clay-500 hover:!bg-clay-500/90"
                onClick={async () => {
                  try {
                    await deleteDiary(pendingDelete);
                  } catch (err) {
                    showToast(err.message, "info");
                  }
                  setPendingDelete(null);
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
