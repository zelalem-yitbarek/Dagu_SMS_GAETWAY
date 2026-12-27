import {Schema,model,type InferSchemaType} from "mongoose";

export const WOREDA_STATUSES = ["active","inactive","blocked"] as const;


export const woredaNameCollation={locale:"en",strength:2}as const;

const woredaSchema = new Schema(
    {
        name:{
            type:String,
            required:[true,"Name is required"],
            trim:true,
            // Unique per sub-city (see the index below), not across the whole country
        },
        // Foreign key to the sub-city; must match the model name registered in subcities.model.ts
        subCity:{
            type:Schema.Types.ObjectId,
            ref:"Subcity",
            required:[true,"SubCity is required"],
            index:true,
        },
        status:{
            type:String,
            enum:{values:WOREDA_STATUSES,message:"Status must be active, inactive or blocked"},
            default:"active",
        }
    },{timestamps:true}
)

woredaSchema.index({subCity:1,name:1},{unique:true,collation:woredaNameCollation});

export const WoredaModel=model("Woreda",woredaSchema);
export type WoredaStatus=(typeof WOREDA_STATUSES)[number];
export type Woreda = InferSchemaType<typeof woredaSchema>;