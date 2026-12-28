import { Router } from "express";
import {adminOnly} from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import { createCity, deleteCity, getCityById, listCities, updateCity } from "./city.controller.js";
import { createCitySchema, updateCitySchema } from "./city.validator.js";

// Mounted at /api/v1/cities in app.ts
export const cityRouter = Router();

cityRouter.get("/", listCities); // ?region=<regionId>&status=active|inactive|blocked
cityRouter.post("/", adminOnly, validateBody(createCitySchema), createCity);
cityRouter.get("/:id", getCityById);
cityRouter.patch("/:id", adminOnly, validateBody(updateCitySchema), updateCity);
cityRouter.delete("/:id", adminOnly, deleteCity);
