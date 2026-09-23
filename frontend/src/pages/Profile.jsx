import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MapPin, Calendar, Share2 } from "lucide-react";
import Button from "../components/Button";
import DiaryMasonryGrid from "../components/DiaryMasonryGrid";
import ShareModal from "../components/ShareModal";
import { useApp } from "../context/AppContext";
import { users } from "../data/users";

function findUser(username, currentUser) {
  if (currentUser.username === username) return currentUser;
  return users.find((u) => u.username === username);
}

export default function Profile() {
  const { username } = useParams();
  const { currentUser, followingIds, toggleFollow, allDiaries, savedIds } = useApp();
  const [tab, setTab] = useState("diaries");
  const [shareOpen, setShareOpen] = useState(false);

  const user = findUser(username, currentUser);

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-3xl text-ink">Traveler not found</h1>
        <p className="text-muted mt-2">We couldn't find anyone with that profile.</p>
      </div>
    );
  }

  const isMe = user.id === currentUser.id;
  const following = followingIds.includes(user.id);
  const userDiaries = allDiaries.filter((d) => d.authorId === user.id);
  const savedDiaries = allDiaries.filter((d) => savedIds.includes(d.id));

  return (
    <div>
      <div className="h-56 sm:h-72 w-full relative overflow-hidden">
        <img src={user.banner} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end gap-5 -mt-16 sm:-mt-14 relative">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-28 h-28 rounded-full object-cover ring-4 ring-paper shadow-lift shrink-0"
          />
          <div className="flex-1 pb-1">
            <h1 className="font-display text-3xl text-ink">{user.name}</h1>
            <div className="flex items-center gap-4 text-sm text-muted mt-1.5">
              {user.location && (
                <span className="flex items-center gap-1"><MapPin size={13} /> {user.location}</span>
              )}
              <span className="flex items-center gap-1"><Calendar size={13} /> Joined {user.joined}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 pb-1">
            {!isMe && (
              <Button variant={following ? "secondary" : "primary"} onClick={() => toggleFollow(user.id)}>
                {following ? "Following" : "Follow"}
              </Button>
            )}
            {isMe && (
              <Button as={Link} to="/create" variant="secondary">
                Edit Profile
              </Button>
            )}
            <Button variant="ghost" onClick={() => setShareOpen(true)} aria-label="Share profile">
              <Share2 size={16} />
            </Button>
          </div>
        </div>

        <p className="text-ink/80 mt-5 max-w-xl">{user.bio}</p>

        <div className="flex items-center gap-8 mt-6 text-sm">
          <div>
            <span className="font-display text-xl text-ink">{userDiaries.length}</span>
            <span className="text-muted ml-1.5">Stories</span>
          </div>
          <div>
            <span className="font-display text-xl text-ink">{formatK(user.followers)}</span>
            <span className="text-muted ml-1.5">Followers</span>
          </div>
          <div>
            <span className="font-display text-xl text-ink">{formatK(user.following)}</span>
            <span className="text-muted ml-1.5">Following</span>
          </div>
          <div>
            <span className="font-display text-xl text-ink">
              {formatK(userDiaries.reduce((s, d) => s + (d.likes || 0), 0))}
            </span>
            <span className="text-muted ml-1.5">Total likes</span>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-8 border-b border-line">
          {["diaries", ...(isMe ? ["saved"] : []), "about"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px capitalize transition-colors ${
                tab === t ? "border-teal-600 text-teal-600" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="py-9">
          {tab === "diaries" && <DiaryMasonryGrid diaries={userDiaries} emptyTitle="No stories yet" emptyText={`${user.name} hasn't published a diary yet.`} />}
          {tab === "saved" && isMe && <DiaryMasonryGrid diaries={savedDiaries} emptyTitle="Nothing saved" emptyText="Save stories to find them here." />}
          {tab === "about" && (
            <div className="max-w-lg space-y-4 text-ink/80 leading-relaxed">
              <p>{user.bio}</p>
              <p className="text-sm text-muted">Based in {user.location}. On Travel Diaries since {user.joined}.</p>
            </div>
          )}
        </div>
      </div>

      <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} title={`${user.name} on Travel Diaries`} />
    </div>
  );
}

function formatK(n) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return n;
}
