import { api, type ApiResponse } from "./api";

export const REGION_STATUSES = ["active", "inactive", "blocked"] as const;
export type RegionStatus = (typeof REGION_STATUSES)[number];

export type Region = {
  _id: string;
  name: string;
  code: string;
  status: RegionStatus;
  createdAt: string;
  updatedAt: string;
};

export type RegionInput = {
  name: string;
  code: string;
  status: RegionStatus;
};

export async function getRegions(): Promise<Region[]> {
  const res = await api.get<ApiResponse<Region[]>>("/regions");
  return res.data.data;
}

export async function createRegion(input: RegionInput): Promise<Region> {
  const res = await api.post<ApiResponse<Region>>("/regions", input);
  return res.data.data;
}

export async function updateRegion(id: string, input: Partial<RegionInput>): Promise<Region> {
  const res = await api.patch<ApiResponse<Region>>(`/regions/${encodeURIComponent(id)}`, input);
  return res.data.data;
}

export async function deleteRegion(id: string): Promise<void> {
  await api.delete(`/regions/${encodeURIComponent(id)}`);
}
