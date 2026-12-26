import type { Request, Response } from "express";
import { ApiError } from "../../utils/api-error.js";
import { REGION_STATUSES, type RegionStatus } from "./region.model.js";
import * as regionService from "./region.service.js";
import type { CreateRegionInput, UpdateRegionInput } from "./region.validator.js";

// Maps HTTP requests to the region service. The request body is already validated
// by validateBody(...) in the routes; Express 5 sends thrown errors to the error handler.

type IdParams = { id: string };

function isRegionStatus(value: unknown): value is RegionStatus {
  return typeof value === "string" && (REGION_STATUSES as readonly string[]).includes(value);
}

export async function createRegion(req: Request<object, object, CreateRegionInput>, res: Response) {
  const region = await regionService.createRegion(req.body);

  res.status(201).json({
    success: true,
    message: "Region created successfully",
    data: region,
  });
}

/** GET /regions?status=active|inactive|blocked */
export async function listRegions(req: Request, res: Response) {
  const { status } = req.query;

  if (status !== undefined && !isRegionStatus(status)) {
    throw new ApiError("Status must be active, inactive, or blocked", 400);
  }

  const regions = await regionService.listRegions({ status });

  res.status(200).json({
    success: true,
    message: "Regions fetched successfully",
    data: regions,
  });
}

export async function getRegionById(req: Request<IdParams>, res: Response) {
  const region = await regionService.getRegionById(req.params.id);

  res.status(200).json({
    success: true,
    message: "Region fetched successfully",
    data: region,
  });
}

export async function updateRegion(req: Request<IdParams, object, UpdateRegionInput>, res: Response) {
  const region = await regionService.updateRegion(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: "Region updated successfully",
    data: region,
  });
}

export async function deleteRegion(req: Request<IdParams>, res: Response) {
  const region = await regionService.deleteRegion(req.params.id);

  res.status(200).json({
    success: true,
    message: "Region deleted successfully",
    data: region,
  });
}
