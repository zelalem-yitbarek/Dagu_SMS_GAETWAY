import {z} from "zod";
import {BLOG_CATEGORY_STATUSES} from "./blog_category.model.js";

const name =  z.string({error: "Blog category name is required"}).trim().min(2,"Blog category name is minimum 2 characters").max(100,"Blog Categories Must be 100 charaters long")
const url =  z.string({error: "Blog category URL is required"}).trim().min(2,"Blog category URL is minimum 2 characters").max(100,"Blog Categories URL Must be 100 charaters long")
const status = z.enum(BLOG_CATEGORY_STATUSES, {error: "Invalid blog category status"})

export const createBlogCategorySchema = z.object({
    name,
    url,
    status: status.optional()
})

/** For updates every field is optional, but at least one must be sent */
export const updateBlogCategorySchema = z.object({
    name: name.optional(),
    url: url.optional(),
    status: status.optional()
}).refine((data) => Object.values(data).some((value) => value !== undefined), {
    error: "Send at least one field to update: name, url or status",
});


export type CreateBlogCategoryInput = z.infer<typeof createBlogCategorySchema>;
export type UpdateBlogCategoryInput = z.infer<typeof updateBlogCategorySchema>;