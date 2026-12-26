import { api, type ApiResponse } from "./api";

export type Blog = {
  _id: string;
  title: string;
  slug: string;
  content: string;
  author: "anonymous" | "user";
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export async function getBlogs(): Promise<Blog[]> {
  const res = await api.get<ApiResponse<Blog[]>>("/blog");
  return res.data.data;
}

export async function getBlog(id: string): Promise<Blog> {
  const res = await api.get<ApiResponse<Blog>>(`/blog/${encodeURIComponent(id)}`);
  return res.data.data;
}

export type BlogInput = {
  title: string;
  content: string;
  author: Blog["author"];
  published: boolean;
};

export async function createBlog(input: BlogInput): Promise<Blog> {
  const res = await api.post<ApiResponse<Blog>>("/blog", input);
  return res.data.data;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** Rough reading time at ~200 words per minute */
export function readingTime(text: string) {
  const words = text.trim().split(/\s+/).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

export function excerpt(text: string, max = 160) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : `${clean.slice(0, max).replace(/\s+\S*$/, "")}…`;
}
