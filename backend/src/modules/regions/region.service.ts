import mongoose from "mongoose";
import { ApiError } from "../../utils/api-error.js";
import { countCitiesInRegion } from "../cities/city.service.js";
import { RegionModel, type RegionStatus } from "./region.model.js";
import type { CreateRegionInput, UpdateRegionInput } from "./region.validator.js";

// Business logic for regions. Throws ApiError for expected failures (400/404/409);
// the controller only maps HTTP requests to these functions.

/** Compare names ignoring case, so "Oromia" and "oromia" count as the same region */
const caseInsensitive = { locale: "en", strength: 2 } as const;

function assertValidId(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError("Invalid region id", 400);
  }
}

/** Throws 409 if another region already uses this name or code */
async function assertUnique({ name, code }: { name?: string; code?: string }, excludeId?: string) {
  const exclude = excludeId ? { _id: { $ne: excludeId } } : {};

  if (name && (await RegionModel.exists({ name, ...exclude }).collation(caseInsensitive))) {
    throw new ApiError(`A region named "${name}" already exists`, 409);
  }
  if (code && (await RegionModel.exists({ code, ...exclude }))) {
    throw new ApiError(`A region with code "${code}" already exists`, 409);
  }
}

export async function createRegion(input: CreateRegionInput) {
  const data = { ...input, code: input.code.toUpperCase() };

  await assertUnique(data);
  return RegionModel.create(data);
}

export async function listRegions(filter: { status?: RegionStatus } = {}) {
  const query = filter.status ? { status: filter.status } : {};
  return RegionModel.find(query).sort({ name: 1 });
}

export async function getRegionById(id: string) {
  assertValidId(id);

  const region = await RegionModel.findById(id);
  if (!region) {
    throw new ApiError("Region not found", 404);
  }
  return region;
}

export async function updateRegion(id: string, input: UpdateRegionInput) {
  assertValidId(id);
  const data = { ...input, ...(input.code && { code: input.code.toUpperCase() }) };

  await assertUnique(data, id);

  const region = await RegionModel.findByIdAndUpdate(id, data, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!region) {
    throw new ApiError("Region not found", 404);
  }
  return region;
}

export async function deleteRegion(id: string) {
  assertValidId(id);

  // Cities reference their region, so a region with cities can't be deleted
  const cityCount = await countCitiesInRegion(id);
  if (cityCount > 0) {
    throw new ApiError(
      `This region has ${cityCount} ${cityCount === 1 ? "city" : "cities"}. Delete or move them first.`,
      409,
    );
  }

  const region = await RegionModel.findByIdAndDelete(id);
  if (!region) {
    throw new ApiError("Region not found", 404);
  }
  return region;
}
