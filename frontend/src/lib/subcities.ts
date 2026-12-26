import { api, type ApiResponse } from "./api";
import type { City } from "./cities";
import type { Region } from "./regions";

export const SUBCITY_STATUSES = ["active", "inactive", "blocked"] as const;
export type SubcityStatus = (typeof SUBCITY_STATUSES)[number];

export type Subcity = {
  _id: string;
  name: string;
  /** The backend returns the city, and that city's region, instead of bare ids */
  city: Pick<City, "_id" | "name" | "status"> & {
    region: Pick<Region, "_id" | "name" | "code" | "status">;
  };
  status: SubcityStatus;
  createdAt: string;
  updatedAt: string;
};

export type SubcityInput = {
  name: string;
  /** City id */
  city: string;
  status: SubcityStatus;
};

export async function getSubcities(): Promise<Subcity[]> {
  const res = await api.get<ApiResponse<Subcity[]>>("/subcities");
  return res.data.data;
}

export async function createSubcity(input: SubcityInput): Promise<Subcity> {
  const res = await api.post<ApiResponse<Subcity>>("/subcities", input);
  return res.data.data;
}

export async function updateSubcity(id: string, input: Partial<SubcityInput>): Promise<Subcity> {
  const res = await api.patch<ApiResponse<Subcity>>(`/subcities/${encodeURIComponent(id)}`, input);
  return res.data.data;
}

export async function deleteSubcity(id: string): Promise<void> {
  await api.delete(`/subcities/${encodeURIComponent(id)}`);
}
