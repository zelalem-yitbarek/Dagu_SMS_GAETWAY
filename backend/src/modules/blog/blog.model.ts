import { Schema, model, type InferSchemaType } from "mongoose";

export const BLOG_AUTHORS = ["anonymous", "user"] as const;

const blogSchema = new Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    slug: { type: String, required: [true, "Slug is required"], unique: true, trim: true },
    content: { type: String, required: [true, "Content is required"], trim: true },
    author: { type: String, enum: BLOG_AUTHORS, default: "anonymous" },
    published: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type Blog = InferSchemaType<typeof blogSchema>;

// Collection name stays "blogs", same as the previous JavaScript backend
export const BlogModel = model("Blogs", blogSchema);
