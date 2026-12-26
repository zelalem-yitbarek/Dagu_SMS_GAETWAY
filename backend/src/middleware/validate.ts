import type { RequestHandler } from "express";
import type { ZodType } from "zod";

/**
 * Validates req.body against a Zod schema. On failure responds 400 with
 * { success: false, message, errors: string[] }, the shape the frontend reads.
 * On success replaces req.body with the parsed (trimmed, defaulted) value.
 */
export const validateBody =
  (schema: ZodType): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((issue) => issue.message),
      });
      return;
    }

    req.body = result.data;
    next();
  };
