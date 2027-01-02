import mongoose from "mongoose";
import { ApiError } from "../../utils/api-error.js";
import { BlogCategoryModel,blogCategoryNameCollation,type BlogCategoryStatus } from "./blog_category.model.js";
import type{CreateBlogCategoryInput,UpdateBlogCategoryInput} from "./blog_category.validator.js";

function assertValidId(id:string){
    if(!mongoose.isValidObjectId(id)){
        throw new ApiError( "Invalid blog category ID",400);
    }
}

// Names and URLs are unique regardless of case. excludeId skips the category being updated.
async function assertUniqueName(name:string, excludeId?:string){
    const taken = await BlogCategoryModel.exists({name, ...(excludeId && {_id:{$ne:excludeId}})}).collation(blogCategoryNameCollation);
    if(taken){
        throw new ApiError(`A blog category named "${name}" already exists`,409);
    }
}

async function assertCategoryURLExists(url:string, excludeId?:string){
    const taken = await BlogCategoryModel.exists({url, ...(excludeId && {_id:{$ne:excludeId}})}).collation(blogCategoryNameCollation);
    if(taken){
        throw new ApiError(`A blog category with URL "${url}" already exists`,409);
    }
}

export async function createBlogCategory(input:CreateBlogCategoryInput){
    await assertUniqueName(input.name);
    await assertCategoryURLExists(input.url);
    return BlogCategoryModel.create(input);
}

export async function listBlogCategories(filter:{status?:BlogCategoryStatus} = {}){
    const query = {...(filter.status && {status:filter.status})};
    return BlogCategoryModel.find(query).sort({name:1});
}

export async function getBlogCategoryById(id:string){
    assertValidId(id);
    const blogCategory = await BlogCategoryModel.findById(id);
    if(!blogCategory){
        throw new ApiError("Blog category not found",404);
    }
    return blogCategory;
}

export async function updateBlogCategory(id:string,input:UpdateBlogCategoryInput){
    assertValidId(id);
    // Only check the fields that were sent (checking an undefined name matched every category)
    if(input.name !== undefined){
        await assertUniqueName(input.name, id);
    }
    if(input.url !== undefined){
        await assertCategoryURLExists(input.url, id);
    }
    const updatedBlogCategory = await BlogCategoryModel.findByIdAndUpdate(id,{$set:input},{
        returnDocument:"after",
        runValidators:true,
    });
    if(!updatedBlogCategory){
        throw new ApiError("Blog category not found",404);
    }
    return updatedBlogCategory;
}

export async function deleteBlogCategory(id:string){
    assertValidId(id);
    const blogCategory = await BlogCategoryModel.findByIdAndDelete(id);
    if(!blogCategory){
        throw new ApiError("Blog category not found",404);
    }
    return blogCategory;
}
