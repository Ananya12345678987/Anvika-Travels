import React, { useEffect, useState } from "react";
import { Heart, Send } from "lucide-react";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import { normalizeUser, timeAgo } from "../utils/mappers";

function CommentCard({ comment, myId, onLike }) {
  const author = normalizeUser(comment.author);
  const liked = (comment.likes || []).map(String).includes(myId);
  if (!author) return null;

  return (
    <div className="flex gap-3">
      <img src={author.avatar} alt={author.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="bg-paper rounded-2xl rounded-tl-sm px-4 py-2.5">
          <p className="text-sm font-medium text-ink">{author.name}</p>
          <p className="text-sm text-ink/85 mt-0.5 break-words">{comment.text}</p>
        </div>
        <div className="flex items-center gap-4 mt-1.5 px-1">
          <span className="text-xs text-muted">{timeAgo(comment.createdAt)}</span>
          <button
            onClick={() => onLike(comment._id)}
            aria-pressed={liked}
            className="flex items-center gap-1 text-xs text-muted hover:text-clay-500 transition-colors"
          >
            <Heart size={12} className={liked ? "fill-clay-500 stroke-clay-500" : ""} />
            {(comment.likes || []).length}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CommentSection({ diaryId }) {
  const { currentUser, isAuthed, showToast } = useApp();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get(`/comments/${diaryId}`)
      .then((list) => !cancelled && setComments(list))
      .catch(() => !cancelled && setComments([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [diaryId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    if (!isAuthed) return showToast("Log in to leave a comment", "info");

    setPosting(true);
    try {
      const created = await api.post(`/comments/${diaryId}`, { text: text.trim() });
      setComments((prev) => [...prev, created]);
      setText("");
    } catch (err) {
      showToast(err.message, "info");
    } finally {
      setPosting(false);
    }
  };

  const likeComment = async (commentId) => {
    if (!isAuthed) return showToast("Log in to like comments", "info");
    const flip = () =>
      setComments((prev) =>
        prev.map((c) => {
          if (c._id !== commentId) return c;
          const ids = (c.likes || []).map(String);
          const likes = ids.includes(currentUser.id)
            ? ids.filter((x) => x !== currentUser.id)
            : [...ids, currentUser.id];
          return { ...c, likes };
        })
      );
    flip();
    try {
      await api.post(`/comments/like/${commentId}`);
    } catch (err) {
      flip();
      showToast(err.message, "info");
    }
  };

  return (
    <div>
      <h3 className="font-display text-2xl text-ink mb-5">
        Comments <span className="text-muted text-lg">({comments.length})</span>
      </h3>

      <form onSubmit={submit} className="flex items-start gap-3 mb-8">
        <img src={currentUser.avatar} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
        <div className="flex-1 relative">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={isAuthed ? "Share your thoughts on this story..." : "Log in to join the conversation"}
            className="w-full bg-paper border border-line rounded-full pl-4 pr-11 py-2.5 text-sm focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20"
          />
          <button
            type="submit"
            aria-label="Post comment"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-teal-600 text-paper flex items-center justify-center hover:bg-teal-700 transition-colors disabled:opacity-40"
            disabled={!text.trim() || posting}
          >
            <Send size={14} />
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-muted text-sm">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-muted text-sm">Be the first to leave a comment on this story.</p>
      ) : (
        <div className="space-y-5">
          {comments.map((c) => (
            <CommentCard comment={c} key={c._id} myId={currentUser.id} onLike={likeComment} />
          ))}
        </div>
      )}
    </div>
  );
}
