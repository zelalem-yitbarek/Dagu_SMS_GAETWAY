import { Router } from "express";
import {adminOnly} from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import {
  createSubcity,
  deleteSubcity,
  getSubcityById,
  listSubcities,
  updateSubcity,
} from "./subCity.controller.js";
import { createSubcitySchema, updateSubcitySchema } from "./subcities.validator.js";

// Mounted at /api/v1/subcities in app.ts
export const subcityRouter = Router();

subcityRouter.get("/", listSubcities); // ?city=<cityId>&status=active|inactive|blocked
subcityRouter.post("/", adminOnly, validateBody(createSubcitySchema), createSubcity);
subcityRouter.get("/:id", getSubcityById);
subcityRouter.patch("/:id", adminOnly, validateBody(updateSubcitySchema), updateSubcity);
subcityRouter.delete("/:id", adminOnly, deleteSubcity);
