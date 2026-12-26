import { Router } from "express";
import { validateBody } from "../../middleware/validate.js";
import { createBlog, getBlogById, getBlogs } from "./blog.controller.js";
import { createBlogSchema } from "./blog.validator.js";

export const blogRouter = Router();

blogRouter.post("/", validateBody(createBlogSchema), createBlog);
blogRouter.get("/", getBlogs);
blogRouter.get("/:id", getBlogById);
