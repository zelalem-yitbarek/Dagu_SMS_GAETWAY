import { api, type ApiResponse } from "./api";

export const BLOG_CATEGORY_STATUSES = ["active", "inactive", "blocked"] as const;
export type BlogCategoryStatus = (typeof BLOG_CATEGORY_STATUSES)[number];

export type BlogCategory = {
  _id: string;
  name: string;
  url: string;
  status: BlogCategoryStatus;
  createdAt: string;
  updatedAt: string;
};

export type BlogCategoryInput = {
  name: string;
  url: string;
  status: BlogCategoryStatus;
};

/** "SMS Marketing & Tips" -> "sms-marketing-tips" */
export function toSlug(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  const res = await api.get<ApiResponse<BlogCategory[]>>("/blog-categories");
  return res.data.data;
}

export async function createBlogCategory(input: BlogCategoryInput): Promise<BlogCategory> {
  const res = await api.post<ApiResponse<BlogCategory>>("/blog-categories", input);
  return res.data.data;
}

export async function updateBlogCategory(id: string, input: Partial<BlogCategoryInput>): Promise<BlogCategory> {
  const res = await api.patch<ApiResponse<BlogCategory>>(`/blog-categories/${encodeURIComponent(id)}`, input);
  return res.data.data;
}

export async function deleteBlogCategory(id: string): Promise<void> {
  await api.delete(`/blog-categories/${encodeURIComponent(id)}`);
}
