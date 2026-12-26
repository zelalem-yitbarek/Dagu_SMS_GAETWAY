import { z } from "zod";
import { BLOG_AUTHORS } from "./blog.model.js";

export const createBlogSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(200, "Title must not exceed 200 characters"),
  content: z
    .string({ error: "Content is required" })
    .trim()
    .min(10, "Content must be at least 10 characters")
    .max(40_000, "Content must not exceed 40000 characters"),
  author: z.enum(BLOG_AUTHORS, { error: "Author must be anonymous or user" }).optional(),
  published: z.boolean({ error: "Published must be true or false" }).optional(),
});

export type CreateBlogInput = z.infer<typeof createBlogSchema>;
