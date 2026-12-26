import { Schema, model, type InferSchemaType } from "mongoose";

export const CITY_STATUSES = ["active", "inactive", "blocked"] as const;

/** Compare names ignoring case, so "Adama" and "adama" count as the same city */
export const cityNameCollation = { locale: "en", strength: 2 } as const;

const citySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    // Foreign key to the Region model; the service checks the region exists
    region: {
      type: Schema.Types.ObjectId,
      ref: "Region",
      required: [true, "Region is required"],
      index: true,
    },
    status: {
      type: String,
      enum: { values: CITY_STATUSES, message: "Status must be active, inactive or blocked" },
      default: "active",
    },
  },
  { timestamps: true },
);

// A city name is unique within its region (case-insensitive), not across the country
citySchema.index({ region: 1, name: 1 }, { unique: true, collation: cityNameCollation });

export type City = InferSchemaType<typeof citySchema>;
export type CityStatus = (typeof CITY_STATUSES)[number];

// Model "City" uses the "cities" collection, same as the previous JavaScript backend
export const CityModel = model("City", citySchema);
