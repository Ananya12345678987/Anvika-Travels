import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import diaryRoutes from "./routes/diaryRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();
connectDB();

const app = express();

// CLIENT_URL can hold one or more comma-separated origins, e.g.
// http://localhost:5173,https://your-site.vercel.app
// If it isn't set, any origin is allowed (fine for local development).
const allowedOrigins = process.env.CLIENT_URL?.split(",").map((o) => o.trim());
app.use(cors(allowedOrigins ? { origin: allowedOrigins } : undefined));
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.get("/api/health", (req, res) => {
  res.json({ status: "Backend is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/diaries", diaryRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/upload", uploadRoutes);

// Unknown API routes -> JSON 404 (instead of Express's HTML page)
app.use("/api", (req, res) => res.status(404).json({ message: "Route not found" }));

// Any error (including multer's "Only image files are allowed") -> JSON
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.code === "LIMIT_FILE_SIZE" ? 413 : err.status || 500;
  const message = err.code === "LIMIT_FILE_SIZE" ? "Image is too large (max 5MB)" : err.message;
  res.status(status).json({ message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
