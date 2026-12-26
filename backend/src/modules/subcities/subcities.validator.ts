import { z } from "zod";
import { SUBCITY_STATUSES } from "./subcities.model.js";

const name = z
  .string({ error: "Subcity name is required" })
  .trim()
  .min(2, "Subcity name must be at least 2 characters")
  .max(100, "Subcity name cannot exceed 100 characters");

const city = z
  .string({ error: "City is required" })
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "City must be a valid city id");

const status = z.enum(SUBCITY_STATUSES, { error: "Status must be active, inactive, or blocked" });

export const createSubcitySchema = z.object({
  name,
  city,
  status: status.optional(),
});

/** For updates every field is optional, but at least one must be sent */
export const updateSubcitySchema = z
  .object({
    name: name.optional(),
    city: city.optional(),
    status: status.optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    error: "Send at least one field to update: name, city or status",
  });

export type CreateSubcityInput = z.infer<typeof createSubcitySchema>;
export type UpdateSubcityInput = z.infer<typeof updateSubcitySchema>;
