import type { Request, Response } from "express";
import { ApiError } from "../../utils/api-error.js";
import { WOREDA_STATUSES, type WoredaStatus } from "./woreda.model.js";
import * as woredaService from "./woreda.service.js";
import type { CreateWoredaInput, UpdateWoredaInput } from "./woreda.validator.js";

// Maps HTTP requests to the woreda service. The request body is already validated
// by validateBody(...) in the routes; Express 5 sends thrown errors to the error handler.

type IdParams = { id: string };

function isWoredaStatus(value: unknown): value is WoredaStatus {
  return typeof value === "string" && (WOREDA_STATUSES as readonly string[]).includes(value);
}

export const createWoreda = async (req: Request<object, object, CreateWoredaInput>, res: Response) => {
  const woreda = await woredaService.createWoreda(req.body);
  res.status(201).json({
    success: true,
    message: "Woreda created successfully",
    data: woreda,
  });
};

/** GET /woredas?subCity=<subCityId>&status=active|inactive|blocked */
export const listWoredas = async (req: Request, res: Response) => {
  const { subCity, status } = req.query;

  if (subCity !== undefined && typeof subCity !== "string") {
    throw new ApiError("Invalid SubCity id", 400);
  }
  if (status !== undefined && !isWoredaStatus(status)) {
    throw new ApiError("Status must be active, inactive, or blocked", 400);
  }

  const woredas = await woredaService.listWoredas({ subCity, status });
  res.status(200).json({
    success: true,
    message: "Woredas fetched successfully",
    data: woredas,
  });
};

export const getWoredaById = async (req: Request<IdParams>, res: Response) => {
  const woreda = await woredaService.getWoredaById(req.params.id);
  res.status(200).json({
    success: true,
    message: "Woreda fetched successfully",
    data: woreda,
  });
};

export const updateWoreda = async (req: Request<IdParams, object, UpdateWoredaInput>, res: Response) => {
  const woreda = await woredaService.updateWoreda(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: "Woreda updated successfully",
    data: woreda,
  });
};

export const deleteWoreda = async (req: Request<IdParams>, res: Response) => {
  const woreda = await woredaService.deleteWoreda(req.params.id);
  res.status(200).json({
    success: true,
    message: "Woreda deleted successfully",
    data: woreda,
  });
};
