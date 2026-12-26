import { z } from "zod";
import { CITY_STATUSES } from "./city.model.js";

const name = z
  .string({ error: "City name is required" })
  .trim()
  .min(2, "City name must be at least 2 characters")
  .max(100, "City name cannot exceed 100 characters");

const region = z
  .string({ error: "Region is required" })
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Region must be a valid region id");

const status = z.enum(CITY_STATUSES, { error: "Status must be active, inactive, or blocked" });

export const createCitySchema = z.object({
  name,
  region,
  status: status.optional(),
});

/** For updates every field is optional, but at least one must be sent */
export const updateCitySchema = z
  .object({
    name: name.optional(),
    region: region.optional(),
    status: status.optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    error: "Send at least one field to update: name, region or status",
  });

export type CreateCityInput = z.infer<typeof createCitySchema>;
export type UpdateCityInput = z.infer<typeof updateCitySchema>;
