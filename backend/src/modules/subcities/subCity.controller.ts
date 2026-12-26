import type { Request, Response } from "express";
import { ApiError } from "../../utils/api-error.js";
import { SUBCITY_STATUSES, type SubcityStatus } from "./subcities.model.js";
import * as subcityService from "./subcities.service.js";
import type { CreateSubcityInput, UpdateSubcityInput } from "./subcities.validator.js";

// Maps HTTP requests to the sub-city service. The request body is already validated
// by validateBody(...) in the routes; Express 5 sends thrown errors to the error handler.

type IdParams = { id: string };

function isSubcityStatus(value: unknown): value is SubcityStatus {
  return typeof value === "string" && (SUBCITY_STATUSES as readonly string[]).includes(value);
}

export async function createSubcity(req: Request<object, object, CreateSubcityInput>, res: Response) {
  const subcity = await subcityService.createSubcity(req.body);

  res.status(201).json({
    success: true,
    message: "Sub-city created successfully",
    data: subcity,
  });
}

/** GET /subcities?city=<cityId>&status=active|inactive|blocked */
export async function listSubcities(req: Request, res: Response) {
  const { city, status } = req.query;

  if (city !== undefined && typeof city !== "string") {
    throw new ApiError("Invalid city id", 400);
  }
  if (status !== undefined && !isSubcityStatus(status)) {
    throw new ApiError("Status must be active, inactive, or blocked", 400);
  }

  const subcities = await subcityService.listSubcities({ city, status });

  res.status(200).json({
    success: true,
    message: "Sub-cities fetched successfully",
    data: subcities,
  });
}

export async function getSubcityById(req: Request<IdParams>, res: Response) {
  const subcity = await subcityService.getSubcityById(req.params.id);

  res.status(200).json({
    success: true,
    message: "Sub-city fetched successfully",
    data: subcity,
  });
}

export async function updateSubcity(req: Request<IdParams, object, UpdateSubcityInput>, res: Response) {
  const subcity = await subcityService.updateSubcity(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: "Sub-city updated successfully",
    data: subcity,
  });
}

export async function deleteSubcity(req: Request<IdParams>, res: Response) {
  const subcity = await subcityService.deleteSubcity(req.params.id);

  res.status(200).json({
    success: true,
    message: "Sub-city deleted successfully",
    data: subcity,
  });
}
