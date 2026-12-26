import { api, type ApiResponse } from "./api";
import type { Region } from "./regions";

export const CITY_STATUSES = ["active", "inactive", "blocked"] as const;
export type CityStatus = (typeof CITY_STATUSES)[number];

export type City = {
  _id: string;
  name: string;
  /** The backend returns the region's details, not just its id */
  region: Pick<Region, "_id" | "name" | "code" | "status">;
  status: CityStatus;
  createdAt: string;
  updatedAt: string;
};

export type CityInput = {
  name: string;
  /** Region id */
  region: string;
  status: CityStatus;
};

export async function getCities(): Promise<City[]> {
  const res = await api.get<ApiResponse<City[]>>("/cities");
  return res.data.data;
}

export async function createCity(input: CityInput): Promise<City> {
  const res = await api.post<ApiResponse<City>>("/cities", input);
  return res.data.data;
}

export async function updateCity(id: string, input: Partial<CityInput>): Promise<City> {
  const res = await api.patch<ApiResponse<City>>(`/cities/${encodeURIComponent(id)}`, input);
  return res.data.data;
}

export async function deleteCity(id: string): Promise<void> {
  await api.delete(`/cities/${encodeURIComponent(id)}`);
}
