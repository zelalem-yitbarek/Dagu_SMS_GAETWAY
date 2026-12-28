import { Router } from "express";
import {adminOnly} from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import { createBlog, getBlogById, getBlogs } from "./blog.controller.js";
import { createBlogSchema } from "./blog.validator.js";

export const blogRouter = Router();

blogRouter.post("/", adminOnly, validateBody(createBlogSchema), createBlog);
blogRouter.get("/", getBlogs);
blogRouter.get("/:id", getBlogById);
