import React from "react";
import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import Button from "./Button";
import { useApp } from "../context/AppContext";

export default function AuthorCard({ author }) {
  const { followingIds, toggleFollow, currentUser } = useApp();
  const isMe = author.id === currentUser.id;
  const following = followingIds.includes(author.id);

  return (
    <div className="flex items-center justify-between gap-4 bg-white rounded-2xl border border-line p-4">
      <Link to={`/profile/${author.username}`} className="flex items-center gap-3 min-w-0">
        <Avatar user={author} size="md" link={false} />
        <div className="min-w-0">
          <p className="font-medium text-ink truncate">{author.name}</p>
          <p className="text-xs text-muted truncate">{author.location}</p>
        </div>
      </Link>
      {!isMe && (
        <Button
          variant={following ? "secondary" : "primary"}
          size="sm"
          onClick={() => toggleFollow(author.id)}
          className="shrink-0"
        >
          {following ? "Following" : "Follow"}
        </Button>
      )}
    </div>
  );
}
