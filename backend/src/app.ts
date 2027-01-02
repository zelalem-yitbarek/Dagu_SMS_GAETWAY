import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { blogRouter } from "./modules/blogs/blog.routes.js";
import { regionRouter } from "./modules/regions/region.routes.js";
import { cityRouter } from "./modules/cities/city.routes.js";
import { subcityRouter } from "./modules/subcities/subCity.router.js";
import { woredaRouter } from "./modules/woredas/woreda.router.js";
import { currencyRouter } from "./modules/currency/currency.router.js";
import { authRouter } from "./modules/users/user.router.js";
import { blogCategoryRouter } from "./modules/blog_Categories/blog_category.router.js";

/** A frontend running on this machine, on any port: localhost:3000, 127.0.0.1:3001, ... */
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/** The deployed frontend(s), always allowed; add more (e.g. a custom domain) with CLIENT_ORIGIN */
const DEPLOYED_ORIGINS = ["https://dagu-sms-gaetway.vercel.app"];

/** Browsers may call the API from a local dev server, the deployed frontend, or a URL in CLIENT_ORIGIN */
export function isAllowedOrigin(origin: string) {
  return (
    LOCAL_ORIGIN.test(origin) || DEPLOYED_ORIGINS.includes(origin) || env.clientOrigins.includes(origin)
  );
}

/** Builds the Express app without starting a server or connecting to MongoDB, so tests can use it directly */
export function createApp() {
  const app = express();

  app.use(
    cors({
      // No Origin header = not a browser (Postman, curl, server-to-server): CORS doesn't apply
      origin: (origin, callback) => callback(null, !origin || isAllowedOrigin(origin)),
      credentials: true,
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));

  app.get("/", (_req, res) => {
    res.json({ success: true, message: "Dagu API is running" });
  });

  app.use("/api/v1/blog", blogRouter);
  app.use("/api/v1/blog-categories", blogCategoryRouter);
  app.use("/api/v1/regions", regionRouter);
  app.use("/api/v1/cities", cityRouter);
  app.use("/api/v1/subcities", subcityRouter);
  app.use("/api/v1/woredas", woredaRouter);
  app.use("/api/v1/currencies", currencyRouter);
  app.use("/api/v1/auth", authRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
