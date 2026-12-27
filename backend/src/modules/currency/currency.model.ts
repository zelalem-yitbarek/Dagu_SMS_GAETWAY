import {Schema, model,type InferSchemaType} from "mongoose";


export const CURRENCY_STATUSES= ["active","inactive","blocked"] as const;

export const currencyNameCollation = {locale:"en",strength:2} as const;

const currencySchema = new Schema({
    name:{
        type:String,
        required:[true,"Name is required"],
        trim:true,
        // Uniqueness comes from the case-insensitive index below; a field-level
        // `unique` here would create a second "name_1" index and MongoDB rejects both.
    },
    code:{
        type:String,
        required:[true,"Code is required"],
        trim:true,
        unique:[true,"Currency code must be unique"],
        maxlength:[3,"Currency code must be 3 characters long"],
    },
    status:{
        type:String,
        enum:{values:CURRENCY_STATUSES,message:"Status must be active, inactive or blocked"},
        default:"active",
    },
},{timestamps:true
})

currencySchema.index({name:1},{unique:true,collation:currencyNameCollation});

export type Currency = InferSchemaType<typeof currencySchema>;
export type CurrencyStatus = (typeof CURRENCY_STATUSES)[number];

export const CurrencyModel = model("Currency",currencySchema);