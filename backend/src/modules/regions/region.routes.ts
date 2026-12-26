import { Router } from "express";
import { validateBody } from "../../middleware/validate.js";
import {
  createRegion,
  deleteRegion,
  getRegionById,
  listRegions,
  updateRegion,
} from "./region.controller.js";
import { createRegionSchema, updateRegionSchema } from "./region.validator.js";

// Mounted at /api/v1/regions in app.ts
export const regionRouter = Router();

regionRouter.get("/", listRegions); // ?status=active|inactive|blocked
regionRouter.post("/", validateBody(createRegionSchema), createRegion);
regionRouter.get("/:id", getRegionById);
regionRouter.patch("/:id", validateBody(updateRegionSchema), updateRegion);
regionRouter.delete("/:id", deleteRegion);
