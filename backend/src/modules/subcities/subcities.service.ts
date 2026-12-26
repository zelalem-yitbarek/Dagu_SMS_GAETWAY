import mongoose from "mongoose";
import { ApiError } from "../../utils/api-error.js";
import { CityModel } from "../cities/city.model.js";
import { SubcityModel, subcityNameCollation, type SubcityStatus } from "./subcities.model.js";
import type { CreateSubcityInput, UpdateSubcityInput } from "./subcities.validator.js";

// Business logic for sub-cities. Throws ApiError for expected failures (400/404/409);
// the controller only maps HTTP requests to these functions.

/** Each sub-city is returned with its city, and that city's region, instead of bare ids */
const CITY_WITH_REGION = {
  path: "city",
  select: "name status region",
  populate: { path: "region", select: "name code status" },
};

function assertValidId(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError("Invalid sub-city id", 400);
  }
}

/** The city foreign key must point at an existing city */
async function assertCityExists(cityId: string) {
  if (!(await CityModel.exists({ _id: cityId }))) {
    throw new ApiError("City not found: choose an existing city", 400);
  }
}

/** Throws 409 if the city already has a sub-city with this name (ignoring case) */
async function assertUniqueInCity(name: string, cityId: string, excludeId?: string) {
  const exclude = excludeId ? { _id: { $ne: excludeId } } : {};
  const taken = await SubcityModel.exists({ name, city: cityId, ...exclude }).collation(subcityNameCollation);

  if (taken) {
    throw new ApiError(`A sub-city named "${name}" already exists in this city`, 409);
  }
}

export async function createSubcity(input: CreateSubcityInput) {
  await assertCityExists(input.city);
  await assertUniqueInCity(input.name, input.city);

  const subcity = await SubcityModel.create(input);
  return subcity.populate(CITY_WITH_REGION);
}

export async function listSubcities(filter: { city?: string; status?: SubcityStatus } = {}) {
  if (filter.city && !mongoose.isValidObjectId(filter.city)) {
    throw new ApiError("Invalid city id", 400);
  }

  const query = {
    ...(filter.city && { city: filter.city }),
    ...(filter.status && { status: filter.status }),
  };
  return SubcityModel.find(query).sort({ name: 1 }).populate(CITY_WITH_REGION);
}

export async function getSubcityById(id: string) {
  assertValidId(id);

  const subcity = await SubcityModel.findById(id).populate(CITY_WITH_REGION);
  if (!subcity) {
    throw new ApiError("Sub-city not found", 404);
  }
  return subcity;
}

export async function updateSubcity(id: string, input: UpdateSubcityInput) {
  assertValidId(id);

  const current = await SubcityModel.findById(id);
  if (!current) {
    throw new ApiError("Sub-city not found", 404);
  }

  if (input.city) {
    await assertCityExists(input.city);
  }

  // Uniqueness depends on the name AND city the sub-city will have after the update
  if (input.name || input.city) {
    await assertUniqueInCity(input.name ?? current.name, input.city ?? current.city.toString(), id);
  }

  const subcity = await SubcityModel.findByIdAndUpdate(id, input, {
    returnDocument: "after",
    runValidators: true,
  }).populate(CITY_WITH_REGION);

  if (!subcity) {
    throw new ApiError("Sub-city not found", 404);
  }
  return subcity;
}

export async function deleteSubcity(id: string) {
  assertValidId(id);

  const subcity = await SubcityModel.findByIdAndDelete(id);
  if (!subcity) {
    throw new ApiError("Sub-city not found", 404);
  }
  return subcity;
}

/** For the city service: a city with sub-cities shouldn't be deleted */
export async function countSubcitiesInCity(cityId: string) {
  return SubcityModel.countDocuments({ city: cityId });
}
