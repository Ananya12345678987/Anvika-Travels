import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    diary: { type: mongoose.Schema.Types.ObjectId, ref: "Diary", required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true } // createdAt replaces your mock "time" strings like "2 days ago"
);

export default mongoose.model("Comment", commentSchema);