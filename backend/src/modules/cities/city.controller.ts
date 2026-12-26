import type { Request, Response } from "express";
import { ApiError } from "../../utils/api-error.js";
import { CITY_STATUSES, type CityStatus } from "./city.model.js";
import * as cityService from "./city.service.js";
import type { CreateCityInput, UpdateCityInput } from "./city.validator.js";

// Maps HTTP requests to the city service. The request body is already validated
// by validateBody(...) in the routes; Express 5 sends thrown errors to the error handler.

type IdParams = { id: string };

function isCityStatus(value: unknown): value is CityStatus {
  return typeof value === "string" && (CITY_STATUSES as readonly string[]).includes(value);
}

export async function createCity(req: Request<object, object, CreateCityInput>, res: Response) {
  const city = await cityService.createCity(req.body);

  res.status(201).json({
    success: true,
    message: "City created successfully",
    data: city,
  });
}

/** GET /cities?region=<regionId>&status=active|inactive|blocked */
export async function listCities(req: Request, res: Response) {
  const { region, status } = req.query;

  if (region !== undefined && typeof region !== "string") {
    throw new ApiError("Invalid region id", 400);
  }
  if (status !== undefined && !isCityStatus(status)) {
    throw new ApiError("Status must be active, inactive, or blocked", 400);
  }

  const cities = await cityService.listCities({ region, status });

  res.status(200).json({
    success: true,
    message: "Cities fetched successfully",
    data: cities,
  });
}

export async function getCityById(req: Request<IdParams>, res: Response) {
  const city = await cityService.getCityById(req.params.id);

  res.status(200).json({
    success: true,
    message: "City fetched successfully",
    data: city,
  });
}

export async function updateCity(req: Request<IdParams, object, UpdateCityInput>, res: Response) {
  const city = await cityService.updateCity(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: "City updated successfully",
    data: city,
  });
}

export async function deleteCity(req: Request<IdParams>, res: Response) {
  const city = await cityService.deleteCity(req.params.id);

  res.status(200).json({
    success: true,
    message: "City deleted successfully",
    data: city,
  });
}
