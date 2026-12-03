// Loads the demo travelers, diaries and comments into MongoDB.
// Run from the backend folder:  npm run seed
// Safe to run more than once: it only replaces its own demo data, never real accounts.
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";
import Diary from "./models/Diary.js";
import Comment from "./models/Comment.js";
import { users as mockUsers } from "../frontend/src/data/users.js";
import { diaries as mockDiaries } from "../frontend/src/data/diaries.js";
import { initialComments } from "../frontend/src/data/comments.js";

dotenv.config();

const SEED_DOMAIN = "@seed.traveldiaries.example";
const DEMO_PASSWORD = "password123";

const daysAgo = (label) => {
  const n = parseInt(label, 10) || 1;
  const unit = /week/.test(label) ? 7 : 1;
  return new Date(Date.now() - n * unit * 24 * 60 * 60 * 1000);
};

await mongoose.connect(process.env.MONGODB_URI);
console.log("Connected to database:", mongoose.connection.name);

// 1. Remove previous demo data
const oldUsers = await User.find({ email: { $regex: `${SEED_DOMAIN}$` } }).select("_id");
const oldIds = oldUsers.map((u) => u._id);
const oldDiaries = await Diary.find({ author: { $in: oldIds } }).select("_id");
await Comment.deleteMany({ diary: { $in: oldDiaries.map((d) => d._id) } });
await Diary.deleteMany({ author: { $in: oldIds } });
await User.deleteMany({ _id: { $in: oldIds } });

// 2. Users
const password = await bcrypt.hash(DEMO_PASSWORD, 10);
const userIdByMockId = {};
for (const u of mockUsers) {
  const created = await User.create({
    name: u.name,
    username: u.username,
    email: `${u.username}${SEED_DOMAIN}`,
    password,
    avatar: u.avatar,
    banner: u.banner,
    bio: u.bio,
    location: u.location,
    baseFollowers: u.followers,
  });
  userIdByMockId[u.id] = created._id;
}

// 3. Diaries
const diaryIdByMockId = {};
for (const d of mockDiaries) {
  const created = await Diary.create({
    title: d.title,
    destination: d.destination,
    country: d.country,
    author: userIdByMockId[d.authorId],
    coverImage: d.coverImage,
    coverHeight: d.coverHeight,
    excerpt: d.excerpt,
    publishedAt: d.publishedAt,
    travelDates: d.travelDates,
    duration: d.duration,
    tripType: d.tripType,
    tags: d.tags,
    bestTime: d.bestTime,
    places: d.places,
    budget: d.budget,
    tips: d.tips,
    itinerary: d.itinerary,
    highlight: d.highlight,
    days: d.days,
    status: "published",
    views: d.views,
    baseLikes: d.likes,
    baseSaves: d.saves,
  });
  diaryIdByMockId[d.id] = created._id;
}

// 4. Comments
let commentCount = 0;
for (const [mockDiaryId, list] of Object.entries(initialComments)) {
  for (const c of list) {
    const createdAt = daysAgo(c.time);
    await Comment.create({
      diary: diaryIdByMockId[mockDiaryId],
      author: userIdByMockId[c.userId],
      text: c.text,
      createdAt,
      updatedAt: createdAt,
    });
    commentCount += 1;
  }
}

console.log(`Seeded ${mockUsers.length} travelers, ${mockDiaries.length} diaries, ${commentCount} comments.`);
console.log(`Demo accounts: <username>${SEED_DOMAIN} / ${DEMO_PASSWORD}  (e.g. ananyarao${SEED_DOMAIN})`);
await mongoose.disconnect();
