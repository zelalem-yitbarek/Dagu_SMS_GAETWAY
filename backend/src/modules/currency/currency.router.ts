import {Router} from "express";
import {validateBody} from "../../middleware/validate.js";
import {createCurrency, getCurrencyById, listCurrencies, updateCurrency} from "./currency.controller.js";
import {createCurrencySchema, updateCurrencySchema} from "./currency.validator.js";

export const currencyRouter = Router();

// No DELETE route: retire a currency by setting its status to inactive or blocked.
currencyRouter.get("/", listCurrencies); // ?status=active|inactive|blocked
currencyRouter.post("/", validateBody(createCurrencySchema), createCurrency);
currencyRouter.get("/:id", getCurrencyById);
currencyRouter.patch("/:id", validateBody(updateCurrencySchema), updateCurrency);
