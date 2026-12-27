import {z} from "zod";
import {CURRENCY_STATUSES} from "./currency.model.js";

const name=z.string({error:"Currency name is required"}).trim().min(2,"Currency name must be at least 2 characters").max(100,"Currency name cannot exceed 100 characters");
const code=z.string({error:"Currency code is required"}).trim().max(3,"Currency code must be at most 3 characters");
const status=z.enum(CURRENCY_STATUSES,{error:"Status must be active, inactive or blocked"});

export const createCurrencySchema=z.object({
    name,
    code,
    status:status.optional(),
})

export const updateCurrencySchema=z.object({
    name:name.optional(),
    code:code.optional(),
    status:status.optional(),
}).refine((data)=>Object.values(data).some((value)=>value!==undefined),{
    error:"Send at least one field to update: name, code or status",
})

export type CreateCurrencyInput=z.infer<typeof createCurrencySchema>;
export type UpdateCurrencyInput=z.infer<typeof updateCurrencySchema>;