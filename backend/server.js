import mongoose from "mongoose";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

import regionRoutes from "./route/region.route.js";
import packageRoutes from "./route/package.route.js";
import cityRoutes from "./route/city.route.js";
import BlogRouter from "./route/blog.route.js";
dotenv.config();

const app = express();

app.use(cookieParser());
app.use(express.json());

// Frontends allowed to call this API. Set CLIENT_URL on the server to the
// deployed frontend URL(s), comma-separated; localhost:3000 is always allowed.
const allowedOrigins = [
  "http://localhost:3000",
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean),
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.get("/", (req, res) => {
  res.json({ message: "API working" });
});

app.use("/api/v1/regions", regionRoutes);
app.use("/api/v1/packages", packageRoutes);
app.use("/api/v1/cities", cityRoutes);
app.use("/api/v1/blog", BlogRouter);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    message,
  });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});