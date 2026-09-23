import React, { useState } from "react";
import { Heart, Send } from "lucide-react";
import { useApp } from "../context/AppContext";
import { getUserById } from "../data/users";

function CommentCard({ comment }) {
  const { currentUser } = useApp();
  const author = comment.userId === "me" ? currentUser : getUserById(comment.userId);
  const [liked, setLiked] = useState(false);
  if (!author) return null;

  return (
    <div className="flex gap-3">
      <img src={author.avatar} alt={author.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="bg-paper rounded-2xl rounded-tl-sm px-4 py-2.5">
          <p className="text-sm font-medium text-ink">{author.name}</p>
          <p className="text-sm text-ink/85 mt-0.5">{comment.text}</p>
        </div>
        <div className="flex items-center gap-4 mt-1.5 px-1">
          <span className="text-xs text-muted">{comment.time}</span>
          <button
            onClick={() => setLiked((l) => !l)}
            className="flex items-center gap-1 text-xs text-muted hover:text-clay-500 transition-colors"
          >
            <Heart size={12} className={liked ? "fill-clay-500 stroke-clay-500" : ""} />
            {comment.likes + (liked ? 1 : 0)}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CommentSection({ diaryId }) {
  const { comments, addComment, currentUser, isAuthed, showToast } = useApp();
  const [text, setText] = useState("");
  const list = comments[diaryId] || [];

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    if (!isAuthed) {
      showToast("Log in to leave a comment", "info");
      return;
    }
    addComment(diaryId, text.trim());
    setText("");
  };

  return (
    <div>
      <h3 className="font-display text-2xl text-ink mb-5">
        Comments <span className="text-muted text-lg">({list.length})</span>
      </h3>

      <form onSubmit={submit} className="flex items-start gap-3 mb-8">
        <img src={currentUser.avatar} alt="You" className="w-9 h-9 rounded-full object-cover shrink-0" />
        <div className="flex-1 relative">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share your thoughts on this story..."
            className="w-full bg-paper border border-line rounded-full pl-4 pr-11 py-2.5 text-sm focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20"
          />
          <button
            type="submit"
            aria-label="Post comment"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-teal-600 text-paper flex items-center justify-center hover:bg-teal-700 transition-colors disabled:opacity-40"
            disabled={!text.trim()}
          >
            <Send size={14} />
          </button>
        </div>
      </form>

      {list.length === 0 ? (
        <p className="text-muted text-sm">Be the first to leave a comment on this story.</p>
      ) : (
        <div className="space-y-5">
          {list.map((c) => (
            <CommentCard comment={c} key={c.id} />
          ))}
        </div>
      )}
    </div>
  );
}
