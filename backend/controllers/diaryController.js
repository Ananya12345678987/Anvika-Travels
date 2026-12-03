import mongoose from "mongoose";
import Diary from "../models/Diary.js";

const AUTHOR_FIELDS = "name username avatar";

// Only these fields may be set by a client. Everything else (author, likes,
// saves, views, baseLikes...) is controlled by the server.
const EDITABLE_FIELDS = [
  "title", "destination", "country", "coverImage", "coverHeight", "excerpt",
  "story", "gallery", "travelDates", "duration", "tripType", "tags", "bestTime",
  "places", "budget", "tips", "itinerary", "highlight", "days", "status",
];

const pickEditable = (body) =>
  Object.fromEntries(EDITABLE_FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

const validId = (id) => mongoose.isValidObjectId(id);

export const getDiaries = async (req, res) => {
  const filter = { status: "published" };
  if (req.query.author && validId(req.query.author)) filter.author = req.query.author;
  const diaries = await Diary.find(filter).populate("author", AUTHOR_FIELDS).sort("-createdAt");
  res.json(diaries);
};

export const getDiaryById = async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ message: "Diary not found" });
  const diary = await Diary.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true }
  ).populate("author", `${AUTHOR_FIELDS} location`);
  if (!diary) return res.status(404).json({ message: "Diary not found" });
  res.json(diary);
};

export const createDiary = async (req, res) => {
  try {
    const diary = await Diary.create({ ...pickEditable(req.body), author: req.userId });
    res.status(201).json(diary);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const updateDiary = async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Diary not found" });
    const diary = await Diary.findById(req.params.id);
    if (!diary) return res.status(404).json({ message: "Diary not found" });
    if (diary.author.toString() !== req.userId) {
      return res.status(403).json({ message: "Not your diary" });
    }
    Object.assign(diary, pickEditable(req.body));
    await diary.save();
    res.json(diary);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const deleteDiary = async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ message: "Diary not found" });
  const diary = await Diary.findById(req.params.id);
  if (!diary) return res.status(404).json({ message: "Diary not found" });
  if (diary.author.toString() !== req.userId) {
    return res.status(403).json({ message: "Not your diary" });
  }
  await diary.deleteOne();
  res.json({ message: "Deleted" });
};

export const getMyDiaries = async (req, res) => {
  const diaries = await Diary.find({ author: req.userId })
    .populate("author", AUTHOR_FIELDS)
    .sort("-createdAt");
  res.json(diaries);
};

const toggleInList = (field, countKey, flagKey) => async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ message: "Diary not found" });
  const diary = await Diary.findById(req.params.id);
  if (!diary) return res.status(404).json({ message: "Diary not found" });

  const already = diary[field].some((id) => id.toString() === req.userId);
  if (already) diary[field].pull(req.userId);
  else diary[field].push(req.userId);
  await diary.save();
  res.json({ [countKey]: diary[field].length, [flagKey]: !already });
};

export const toggleLike = toggleInList("likes", "likes", "liked");
export const toggleSave = toggleInList("saves", "saves", "saved");
