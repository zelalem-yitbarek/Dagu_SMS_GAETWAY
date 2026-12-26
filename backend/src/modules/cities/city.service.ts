import mongoose from "mongoose";
import { ApiError } from "../../utils/api-error.js";
import { RegionModel } from "../regions/region.model.js";
import { CityModel, cityNameCollation, type CityStatus } from "./city.model.js";
import type { CreateCityInput, UpdateCityInput } from "./city.validator.js";

// Business logic for cities. Throws ApiError for expected failures (400/404/409);
// the controller only maps HTTP requests to these functions.

/** Region fields returned with every city instead of the bare id */
const REGION_FIELDS = "name code status";

function assertValidId(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError("Invalid city id", 400);
  }
}

/** The region foreign key must point at an existing region */
async function assertRegionExists(regionId: string) {
  if (!(await RegionModel.exists({ _id: regionId }))) {
    throw new ApiError("Region not found: choose an existing region", 400);
  }
}

/** Throws 409 if the region already has a city with this name (ignoring case) */
async function assertUniqueInRegion(name: string, regionId: string, excludeId?: string) {
  const exclude = excludeId ? { _id: { $ne: excludeId } } : {};
  const taken = await CityModel.exists({ name, region: regionId, ...exclude }).collation(cityNameCollation);

  if (taken) {
    throw new ApiError(`A city named "${name}" already exists in this region`, 409);
  }
}

export async function createCity(input: CreateCityInput) {
  await assertRegionExists(input.region);
  await assertUniqueInRegion(input.name, input.region);

  const city = await CityModel.create(input);
  return city.populate("region", REGION_FIELDS);
}

export async function listCities(filter: { region?: string; status?: CityStatus } = {}) {
  if (filter.region && !mongoose.isValidObjectId(filter.region)) {
    throw new ApiError("Invalid region id", 400);
  }

  const query = {
    ...(filter.region && { region: filter.region }),
    ...(filter.status && { status: filter.status }),
  };
  return CityModel.find(query).sort({ name: 1 }).populate("region", REGION_FIELDS);
}

export async function getCityById(id: string) {
  assertValidId(id);

  const city = await CityModel.findById(id).populate("region", REGION_FIELDS);
  if (!city) {
    throw new ApiError("City not found", 404);
  }
  return city;
}

export async function updateCity(id: string, input: UpdateCityInput) {
  assertValidId(id);

  const current = await CityModel.findById(id);
  if (!current) {
    throw new ApiError("City not found", 404);
  }

  if (input.region) {
    await assertRegionExists(input.region);
  }

  // Uniqueness depends on the name AND region the city will have after the update
  if (input.name || input.region) {
    await assertUniqueInRegion(input.name ?? current.name, input.region ?? current.region.toString(), id);
  }

  const city = await CityModel.findByIdAndUpdate(id, input, {
    returnDocument: "after",
    runValidators: true,
  }).populate("region", REGION_FIELDS);

  if (!city) {
    throw new ApiError("City not found", 404);
  }
  return city;
}

export async function deleteCity(id: string) {
  assertValidId(id);

  const city = await CityModel.findByIdAndDelete(id);
  if (!city) {
    throw new ApiError("City not found", 404);
  }
  return city;
}

/** Used by the region service to keep the foreign key valid */
export async function countCitiesInRegion(regionId: string) {
  return CityModel.countDocuments({ region: regionId });
}
