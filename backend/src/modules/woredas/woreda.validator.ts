import {z} from "zod";
import{WOREDA_STATUSES} from "./woreda.model.js";

const name=z.string({error:"Woreda name is required"})
.trim()
.min(2,"Woreda name must be at least 2 characters")
.max(100,"Woreda name cannot exceed 100 characters");
const subCity=z.string({error:"SubCity is required"}).trim()
.regex(/^[0-9a-fA-F]{24}$/,"SubCity must be a valid subCity id");
const status=z.enum(WOREDA_STATUSES,{error:"Status must be active, inactive or blocked"});

export const createWoredaSchema=z.object({
    name,
    subCity,
    status:status.optional(),
});

export const updateWoredaSchema=z.object({
    name: name.optional(),
    subCity: subCity.optional(),
    status: status.optional(),
}).refine((data) => Object.values(data).some((value) => value !== undefined), {
    error: "Send at least one field to update: name, subCity or status",
  });

  export type CreateWoredaInput=z.infer<typeof createWoredaSchema>;
  export type UpdateWoredaInput=z.infer<typeof updateWoredaSchema>;