import { Schema, model, type InferSchemaType } from "mongoose";

export const REGION_STATUSES = ["active", "inactive", "blocked"] as const;

const regionSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      required: [true, "Code is required"],
      unique: true,
      trim: true,
      minlength: [3, "Code must be exactly 3 characters"],
      maxlength: [3, "Code must be exactly 3 characters"],
    },
    status: {
      type: String,
      enum: { values: REGION_STATUSES, message: "Status must be active, inactive or blocked" },
      default: "active",
    },
  },
  { timestamps: true },
);

export type Region = InferSchemaType<typeof regionSchema>;
export type RegionStatus = (typeof REGION_STATUSES)[number];

// Model name stays "Region" (collection "regions"), same as the previous JavaScript backend
export const RegionModel = model("Region", regionSchema);
