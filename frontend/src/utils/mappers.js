// The backend and the UI describe diaries/users slightly differently.
// These helpers convert backend data into the shape the components already use,
// so the components don't need to know about MongoDB.
import { API_ORIGIN } from "./api";

// "/uploads/x.jpg" -> "http://localhost:5000/uploads/x.jpg"; full URLs pass through.
export function assetUrl(path) {
  if (!path) return "";
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  return `${API_ORIGIN}${path}`;
}

// The reverse of assetUrl: store "/uploads/x.jpg", not "http://localhost:5000/uploads/x.jpg",
// so saved diaries keep working when the backend moves to a new address.
export function storedPath(url) {
  if (!url) return "";
  return url.startsWith(`${API_ORIGIN}/uploads/`) ? url.slice(API_ORIGIN.length) : url;
}

// A letter-in-a-circle avatar for people who haven't uploaded a photo.
export function avatarFor(user) {
  if (user?.avatar) return assetUrl(user.avatar);
  const letter = (user?.name || "?").trim().charAt(0).toUpperCase().replace(/[^\p{L}\p{N}]/gu, "?");
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>` +
    `<rect width='120' height='120' fill='#245A4C'/>` +
    `<text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' ` +
    `font-family='Georgia,serif' font-size='56' fill='#FBF8F3'>${letter}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const DEFAULT_BANNER =
  "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=1400&h=500&fit=crop";

export const GUEST = {
  id: "guest",
  name: "Guest",
  username: "",
  avatar: avatarFor({ name: "G" }),
  bio: "",
  location: "",
};

export function normalizeUser(u) {
  if (!u) return null;
  return {
    ...u,
    id: String(u._id || u.id),
    avatar: avatarFor(u),
    banner: assetUrl(u.banner) || DEFAULT_BANNER,
    joined: u.createdAt
      ? new Date(u.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
      : "",
  };
}

// `myId` lets us work out "liked by me" while keeping the counts the UI expects:
// diary.likes is the number of likes NOT counting mine (LikeButton adds +1 when I like it).
export function normalizeDiary(d, myId) {
  if (!d) return null;
  const likedBy = (d.likes || []).map(String);
  const savedBy = (d.saves || []).map(String);
  const author = d.author && typeof d.author === "object" ? normalizeUser(d.author) : null;

  return {
    ...d,
    id: String(d._id || d.id),
    author,
    authorId: author?.id,
    coverImage: assetUrl(d.coverImage),
    coverHeight: d.coverHeight || 340,
    excerpt: d.excerpt || "",
    publishedAt: d.publishedAt || d.createdAt,
    travelDates: d.travelDates || {},
    tags: d.tags || [],
    places: d.places || [],
    tips: d.tips || [],
    itinerary: d.itinerary || [],
    highlight: d.highlight?.text ? d.highlight : null,
    gallery: (d.gallery || []).map(assetUrl),
    days: (d.days || []).map((day) => ({ ...day, photos: (day.photos || []).map(assetUrl) })),
    likes: (d.baseLikes || 0) + likedBy.filter((id) => id !== myId).length,
    saves: (d.baseSaves || 0) + savedBy.filter((id) => id !== myId).length,
    likesTotal: (d.baseLikes || 0) + likedBy.length,
    savesTotal: (d.baseSaves || 0) + savedBy.length,
  };
}

export function timeAgo(dateStr) {
  const seconds = Math.max(0, (Date.now() - new Date(dateStr).getTime()) / 1000);
  if (Number.isNaN(seconds)) return "";
  if (seconds < 60) return "Just now";
  const steps = [
    [60, "minute"],
    [60 * 60, "hour"],
    [60 * 60 * 24, "day"],
    [60 * 60 * 24 * 7, "week"],
    [60 * 60 * 24 * 30, "month"],
    [60 * 60 * 24 * 365, "year"],
  ];
  let unit = steps[0];
  for (const s of steps) if (seconds >= s[0]) unit = s;
  const n = Math.floor(seconds / unit[0]);
  return `${n} ${unit[1]}${n > 1 ? "s" : ""} ago`;
}
