import {Router} from "express";
import {adminOnly} from "../../middleware/auth.js";
import {validateBody} from "../../middleware/validate.js";
import {
    createBlogCategory,
    deleteBlogCategory,
    getBlogCategoryById,
    listBlogCategories,
    updateBlogCategory,
} from "./blog_category.controller.js";
import {createBlogCategorySchema, updateBlogCategorySchema} from "./blog_category.validator.js";

export const blogCategoryRouter = Router();

// Reading is public; creating, updating and deleting need an admin token
blogCategoryRouter.get("/", listBlogCategories); // ?status=active|inactive|blocked
blogCategoryRouter.post("/", adminOnly, validateBody(createBlogCategorySchema), createBlogCategory);
blogCategoryRouter.get("/:id", getBlogCategoryById);
blogCategoryRouter.patch("/:id", adminOnly, validateBody(updateBlogCategorySchema), updateBlogCategory);
blogCategoryRouter.delete("/:id", adminOnly, deleteBlogCategory);
