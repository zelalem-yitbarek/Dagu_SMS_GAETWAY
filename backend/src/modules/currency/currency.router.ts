import {Router, type RequestHandler} from "express";
import {adminOnly} from "../../middleware/auth.js";
import {validateBody} from "../../middleware/validate.js";
import {createCurrency, getCurrencyById, listCurrencies, updateCurrency} from "./currency.controller.js";
import {createCurrencySchema, updateCurrencySchema} from "./currency.validator.js";

export const currencyRouter = Router();

// PATCH without an id would otherwise be a plain 404; say what's missing instead.
const patchNeedsId: RequestHandler = (_req, res) => {
    res.status(400).json({
        success: false,
        message: "Add the currency id to the URL to update it: PATCH /api/v1/currencies/<id>",
    });
};

// Only GET and PATCH exist on a single currency. POST here (often a PATCH sent with the
// wrong method) must not create anything, so answer 405 and point to PATCH.
const singleCurrencyMethodNotAllowed: RequestHandler = (req, res) => {
    res.set("Allow", "GET, PATCH");
    res.status(405).json({
        success: false,
        message: `${req.method} is not allowed on a single currency. Use PATCH /api/v1/currencies/<id> to update it; currencies cannot be deleted, set status to inactive or blocked instead`,
    });
};

currencyRouter.get("/", listCurrencies); // ?status=active|inactive|blocked
currencyRouter.post("/", adminOnly, validateBody(createCurrencySchema), createCurrency); // the ONLY route that creates
currencyRouter.patch("/", adminOnly, patchNeedsId);
currencyRouter.get("/:id", getCurrencyById);
currencyRouter.patch("/:id", adminOnly, validateBody(updateCurrencySchema), updateCurrency);
currencyRouter.all("/:id", singleCurrencyMethodNotAllowed);
