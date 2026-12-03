import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MapPin, Calendar, Share2 } from "lucide-react";
import Button from "../components/Button";
import Modal from "../components/Modal";
import DiaryMasonryGrid from "../components/DiaryMasonryGrid";
import ShareModal from "../components/ShareModal";
import EmptyState from "../components/EmptyState";
import { MasonrySkeleton } from "../components/LoadingSkeleton";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import { normalizeDiary, normalizeUser } from "../utils/mappers";
import { formatCompactNumber } from "../utils/format";
import { Compass } from "lucide-react";

const inputClass =
  "w-full bg-paper border border-line rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20";

function EditProfileModal({ open, onClose, user }) {
  const { updateProfile, showToast } = useApp();
  const [form, setForm] = useState({ name: "", bio: "", location: "" });
  const [avatarFile, setAvatarFile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ name: user.name || "", bio: user.bio || "", location: user.location || "" });
      setAvatarFile(null);
    }
  }, [open, user]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const changes = { ...form };
      if (avatarFile) {
        const body = new FormData();
        body.append("image", avatarFile);
        changes.avatar = (await api.post("/upload/single", body)).url;
      }
      await updateProfile(changes);
      showToast("Profile updated");
      onClose(true);
    } catch (err) {
      showToast(err.message, "info");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={() => onClose(false)} title="Edit profile" maxWidth="max-w-lg">
      <form onSubmit={save} className="space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-ink/80 block mb-1.5">Name</span>
          <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-ink/80 block mb-1.5">Location</span>
          <input className={inputClass} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-ink/80 block mb-1.5">Bio</span>
          <textarea className={`${inputClass} min-h-[90px]`} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-ink/80 block mb-1.5">Profile photo</span>
          <input type="file" accept="image/*" className="text-sm" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} />
        </label>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={() => onClose(false)}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Profile() {
  const { username } = useParams();
  const { currentUser, isAuthed, followingIds, toggleFollow, allDiaries, savedIds } = useApp();
  const [tab, setTab] = useState("diaries");
  const [shareOpen, setShareOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const [profile, setProfile] = useState(null);
  const [rawDiaries, setRawDiaries] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ok | missing

  const load = useCallback(async () => {
    try {
      const p = await api.get(`/users/${encodeURIComponent(username)}`);
      setProfile(normalizeUser(p));
      setRawDiaries(await api.get(`/diaries?author=${p._id}`));
      setStatus("ok");
    } catch {
      setStatus("missing");
    }
  }, [username]);

  useEffect(() => {
    setStatus("loading");
    setTab("diaries");
    load();
  }, [load]);

  const userDiaries = useMemo(
    () => rawDiaries.map((d) => normalizeDiary(d, currentUser.id)),
    [rawDiaries, currentUser.id]
  );
  const savedDiaries = allDiaries.filter((d) => savedIds.includes(d.id));

  if (status === "loading") {
    return (
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-16">
        <MasonrySkeleton count={4} />
      </div>
    );
  }

  if (status === "missing") {
    return (
      <div className="max-w-2xl mx-auto px-5 py-24">
        <EmptyState icon={Compass} title="Traveler not found" text="We couldn't find anyone with that profile." />
      </div>
    );
  }

  const isMe = isAuthed && profile.id === currentUser.id;
  const following = followingIds.includes(profile.id);
  const totalLikes = userDiaries.reduce((sum, d) => sum + d.likesTotal, 0);

  const handleFollow = async () => {
    await toggleFollow(profile.id);
    load(); // refresh the follower count
  };

  return (
    <div>
      <div className="h-56 sm:h-72 w-full relative overflow-hidden">
        <img src={profile.banner} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end gap-5 -mt-16 sm:-mt-14 relative">
          <img
            src={profile.avatar}
            alt={profile.name}
            className="w-28 h-28 rounded-full object-cover ring-4 ring-paper shadow-lift shrink-0"
          />
          <div className="flex-1 pb-1">
            <h1 className="font-display text-3xl text-ink">{profile.name}</h1>
            <div className="flex items-center gap-4 text-sm text-muted mt-1.5">
              {profile.location && (
                <span className="flex items-center gap-1"><MapPin size={13} /> {profile.location}</span>
              )}
              {profile.joined && (
                <span className="flex items-center gap-1"><Calendar size={13} /> Joined {profile.joined}</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 pb-1">
            {!isMe && (
              <Button variant={following ? "secondary" : "primary"} onClick={handleFollow}>
                {following ? "Following" : "Follow"}
              </Button>
            )}
            {isMe && (
              <Button variant="secondary" onClick={() => setEditOpen(true)}>
                Edit Profile
              </Button>
            )}
            <Button variant="ghost" onClick={() => setShareOpen(true)} aria-label="Share profile">
              <Share2 size={16} />
            </Button>
          </div>
        </div>

        {profile.bio && <p className="text-ink/80 mt-5 max-w-xl">{profile.bio}</p>}

        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 mt-6 text-sm">
          <div>
            <span className="font-display text-xl text-ink">{userDiaries.length}</span>
            <span className="text-muted ml-1.5">Stories</span>
          </div>
          <div>
            <span className="font-display text-xl text-ink">{formatCompactNumber(profile.followers || 0)}</span>
            <span className="text-muted ml-1.5">Followers</span>
          </div>
          <div>
            <span className="font-display text-xl text-ink">{formatCompactNumber(profile.followingCount || 0)}</span>
            <span className="text-muted ml-1.5">Following</span>
          </div>
          <div>
            <span className="font-display text-xl text-ink">{formatCompactNumber(totalLikes)}</span>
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
          {tab === "diaries" && (
            <DiaryMasonryGrid
              diaries={userDiaries}
              emptyTitle="No stories yet"
              emptyText={`${profile.name} hasn't published a diary yet.`}
            />
          )}
          {tab === "saved" && isMe && (
            <DiaryMasonryGrid diaries={savedDiaries} emptyTitle="Nothing saved" emptyText="Save stories to find them here." />
          )}
          {tab === "about" && (
            <div className="max-w-lg space-y-4 text-ink/80 leading-relaxed">
              <p>{profile.bio || "No bio yet."}</p>
              <p className="text-sm text-muted">
                {profile.location ? `Based in ${profile.location}. ` : ""}On Travel Diaries since {profile.joined}.
              </p>
              {isMe && (
                <Link to="/my-diaries" className="text-teal-600 font-medium text-sm">
                  Manage my diaries
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} title={`${profile.name} on Travel Diaries`} />
      {isMe && (
        <EditProfileModal
          open={editOpen}
          onClose={(saved) => {
            setEditOpen(false);
            if (saved) load();
          }}
          user={profile}
        />
      )}
    </div>
  );
}
