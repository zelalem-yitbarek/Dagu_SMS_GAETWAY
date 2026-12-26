import type { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";
import { ApiError } from "../utils/api-error.js";

export const notFound: RequestHandler = (req, _res, next) => {
  next(new ApiError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let statusCode = 500;
  let message = "Internal Server Error";

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  } else if (err?.code === 11000) {
    // MongoDB duplicate key (e.g. a unique slug)
    statusCode = 409;
    message = `Duplicate value for: ${Object.keys(err.keyValue ?? {}).join(", ") || "unique field"}`;
  } else if (err?.type === "entity.parse.failed") {
    // Malformed JSON body
    statusCode = 400;
    message = "Request body is not valid JSON";
  } else {
    console.error(err);
  }

  res.status(statusCode).json({ success: false, message });
};
