import Diary from "../models/Diary.js";

export const getDiaries = async (req, res) => {
  const diaries = await Diary.find({ status: "published" })
    .populate("author", "name username avatar")
    .sort("-createdAt");
  res.json(diaries);
};

export const getDiaryById = async (req, res) => {
  const diary = await Diary.findById(req.params.id).populate("author", "name username avatar location");
  if (!diary) return res.status(404).json({ message: "Diary not found" });
  diary.views += 1;
  await diary.save();
  res.json(diary);
};

export const createDiary = async (req, res) => {
  try {
    const diary = await Diary.create({ ...req.body, author: req.userId });
    res.status(201).json(diary);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const updateDiary = async (req, res) => {
  const diary = await Diary.findById(req.params.id);
  if (!diary) return res.status(404).json({ message: "Diary not found" });
  if (diary.author.toString() !== req.userId) {
    return res.status(403).json({ message: "Not your diary" });
  }
  Object.assign(diary, req.body);
  await diary.save();
  res.json(diary);
};

export const deleteDiary = async (req, res) => {
  const diary = await Diary.findById(req.params.id);
  if (!diary) return res.status(404).json({ message: "Diary not found" });
  if (diary.author.toString() !== req.userId) {
    return res.status(403).json({ message: "Not your diary" });
  }
  await diary.deleteOne();
  res.json({ message: "Deleted" });
};

export const getMyDiaries = async (req, res) => {
  const diaries = await Diary.find({ author: req.userId }).sort("-createdAt");
  res.json(diaries);
};

export const toggleLike = async (req, res) => {
  const diary = await Diary.findById(req.params.id);
  if (!diary) return res.status(404).json({ message: "Diary not found" });

  const alreadyLiked = diary.likes.includes(req.userId);
  if (alreadyLiked) {
    diary.likes.pull(req.userId);
  } else {
    diary.likes.push(req.userId);
  }
  await diary.save();
  res.json({ likes: diary.likes.length, liked: !alreadyLiked });
};

export const toggleSave = async (req, res) => {
  const diary = await Diary.findById(req.params.id);
  if (!diary) return res.status(404).json({ message: "Diary not found" });

  const alreadySaved = diary.saves.includes(req.userId);
  if (alreadySaved) {
    diary.saves.pull(req.userId);
  } else {
    diary.saves.push(req.userId);
  }
  await diary.save();
  res.json({ saves: diary.saves.length, saved: !alreadySaved });
};