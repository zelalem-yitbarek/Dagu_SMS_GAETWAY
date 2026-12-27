import type { Request, Response } from "express";
import { ApiError } from "../../utils/api-error.js";
import { CURRENCY_STATUSES, type CurrencyStatus } from "./currency.model.js";
import * as currencyService from "./currency.service.js";
import type { CreateCurrencyInput, UpdateCurrencyInput } from "./currency.validator.js";

// Maps HTTP requests to the currency service. The request body is already validated
// by validateBody(...) in the routes; Express 5 sends thrown errors to the error handler.
// There is intentionally no delete: currencies are retired by setting status to inactive/blocked.

type IdParams = { id: string };

function isCurrencyStatus(value: unknown): value is CurrencyStatus {
  return typeof value === "string" && (CURRENCY_STATUSES as readonly string[]).includes(value);
}

export const createCurrency = async (req: Request<object, object, CreateCurrencyInput>, res: Response) => {
  const currency = await currencyService.createCurrency(req.body);
  res.status(201).json({
    success: true,
    message: "Currency created successfully",
    data: currency,
  });
};

/** GET /currencies?status=active|inactive|blocked */
export const listCurrencies = async (req: Request, res: Response) => {
  const { status } = req.query;

  if (status !== undefined && !isCurrencyStatus(status)) {
    throw new ApiError("Status must be active, inactive, or blocked", 400);
  }

  const currencies = await currencyService.listCurrencies({ status });
  res.status(200).json({
    success: true,
    message: "Currencies fetched successfully",
    data: currencies,
  });
};

export const getCurrencyById = async (req: Request<IdParams>, res: Response) => {
  const currency = await currencyService.getCurrencyById(req.params.id);
  res.status(200).json({
    success: true,
    message: "Currency fetched successfully",
    data: currency,
  });
};

export const updateCurrency = async (req: Request<IdParams, object, UpdateCurrencyInput>, res: Response) => {
  const currency = await currencyService.updateCurrency(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: "Currency updated successfully",
    data: currency,
  });
};
