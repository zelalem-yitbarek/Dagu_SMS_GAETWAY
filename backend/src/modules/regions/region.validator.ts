import { z } from "zod";
import { REGION_STATUSES } from "./region.model.js";

const name = z.string({ error: "Region name is required" }).trim()
  .min(2, "Region name must be at least 2 characters")
  .max(100, "Region name cannot exceed 100 characters");

const code = z
  .string({ error: "Code is required" })
  .trim()
  .length(3, "Code must be exactly 3 characters");

const status = z.enum(REGION_STATUSES, { error: "Status must be active, inactive, or blocked" });

export const createRegionSchema = z.object({
  name,
  code,
  status: status.optional(),
});

/** For updates every field is optional, but at least one must be sent */
export const updateRegionSchema = z
  .object({
    name: name.optional(),
    code: code.optional(),
    status: status.optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    error: "Send at least one field to update: name, code or status",
  });

export type CreateRegionInput = z.infer<typeof createRegionSchema>;
export type UpdateRegionInput = z.infer<typeof updateRegionSchema>;
