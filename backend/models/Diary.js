import mongoose from "mongoose";

const daySchema = new mongoose.Schema(
  {
    day: Number,
    title: String,
    text: String,
    photos: [String],
  },
  { _id: false }
);

const diarySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    destination: { type: String, required: true },
    country: { type: String, default: "" },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    coverImage: { type: String, default: "" },
    excerpt: { type: String, default: "" },
    story: { type: String, default: "" },
    gallery: [String],
    coverHeight: { type: Number, default: 340 },
    publishedAt: String,
    baseLikes: { type: Number, default: 0 }, // seed data only
    baseSaves: { type: Number, default: 0 }, // seed data only
    travelDates: {
      start: String,
      end: String,
    },
    duration: String,
    tripType: { type: String, enum: ["Solo", "Couple", "Friends", "Family"], default: "Solo" },
    tags: [String],
    bestTime: String,
    places: [String],
    budget: {
      accommodation: { type: Number, default: 0 },
      food: { type: Number, default: 0 },
      transport: { type: Number, default: 0 },
      activities: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
    tips: [String],
    itinerary: [{ day: Number, label: String, text: String }],
    highlight: { title: String, text: String },
    days: [daySchema],
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    views: { type: Number, default: 0 },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    saves: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export default mongoose.model("Diary", diarySchema);