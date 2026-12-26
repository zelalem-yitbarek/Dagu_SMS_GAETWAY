import type { Request, Response } from "express";
import mongoose from "mongoose";
import slugify from "slugify";
import { ApiError } from "../../utils/api-error.js";
import { BlogModel } from "./blog.model.js";
import type { CreateBlogInput } from "./blog.validator.js";

// Express 5 forwards rejected promises to the error handler, so no try/catch is needed

export async function createBlog(req: Request<object, object, CreateBlogInput>, res: Response) {
  const { title, content, author, published } = req.body;
  const slug = slugify(title, { lower: true, strict: true, trim: true });

  if (!slug) {
    throw new ApiError("Title must contain letters or numbers", 400);
  }

  const existing = await BlogModel.exists({ $or: [{ title }, { slug }] });
  if (existing) {
    throw new ApiError("A blog with this title already exists", 409);
  }

  const blog = await BlogModel.create({ title, slug, content, author, published });

  res.status(201).json({
    success: true,
    message: "Blog created successfully",
    data: blog,
  });
}

export async function getBlogs(_req: Request, res: Response) {
  const blogs = await BlogModel.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    message: "Blogs fetched successfully",
    data: blogs,
  });
}

export async function getBlogById(req: Request<{ id: string }>, res: Response) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError("Invalid blog id", 400);
  }

  const blog = await BlogModel.findById(id);
  if (!blog) {
    throw new ApiError("Blog not found", 404);
  }

  res.status(200).json({
    success: true,
    message: "Blog fetched successfully",
    data: blog,
  });
}
