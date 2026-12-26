import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { blogRouter } from "./modules/blogs/blog.routes.js";
import { regionRouter } from "./modules/regions/region.routes.js";
import { cityRouter } from "./modules/cities/city.routes.js";
import { subcityRouter } from "./modules/subcities/subCity.router.js";

/** Builds the Express app without starting a server or connecting to MongoDB, so tests can use it directly */
export function createApp() {
  const app = express();

  app.use(cors({ origin: env.clientOrigins, credentials: true }));
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));

  app.get("/", (_req, res) => {
    res.json({ success: true, message: "Dagu API is running" });
  });

  app.use("/api/v1/blog", blogRouter);
  app.use("/api/v1/regions", regionRouter);
  app.use("/api/v1/cities", cityRouter);
  app.use("/api/v1/subcities", subcityRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
