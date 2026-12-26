import { Schema, model, type InferSchemaType } from "mongoose";

export const SUBCITY_STATUSES = ["active", "inactive", "blocked"] as const;

/** Compare names ignoring case, so "Adama" and "adama" count as the same subcity */
export const subcityNameCollation = { locale: "en", strength: 2 } as const;

const subcitySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    // Foreign key to the City model; the service checks the city exists
    city: {
      type: Schema.Types.ObjectId,
      ref: "City",
      required: [true, "City is required"],
      index: true,
    },
    status: {
      type: String,
      enum: { values: SUBCITY_STATUSES, message: "Status must be active, inactive or blocked" },
      default: "active",
    },
  },
  { timestamps: true },
);

// A subcity name is unique within its city (case-insensitive), not across the country
subcitySchema.index({ city: 1, name: 1 }, { unique: true, collation: subcityNameCollation });

export type Subcity = InferSchemaType<typeof subcitySchema>;
export type SubcityStatus = (typeof SUBCITY_STATUSES)[number];

// Model "Subcity" uses the "subcities" collection
export const SubcityModel = model("Subcity", subcitySchema);
