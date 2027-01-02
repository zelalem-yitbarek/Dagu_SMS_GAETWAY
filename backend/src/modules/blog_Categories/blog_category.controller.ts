import {type Request, type Response} from 'express';
import {ApiError} from '../../utils/api-error.js';
import {BLOG_CATEGORY_STATUSES, type BlogCategoryStatus} from './blog_category.model.js';
import * as blogCategoryService from './blog_category.service.js';
import type {CreateBlogCategoryInput, UpdateBlogCategoryInput} from './blog_category.validator.js';

// Maps HTTP requests to the blog category service. The request body is already validated
// by validateBody(...) in the routes; Express 5 sends thrown errors to the error handler.

type IdParams = {id:string};

function isValidStatus(value: unknown): value is BlogCategoryStatus {
  return typeof value === 'string' && (BLOG_CATEGORY_STATUSES as readonly string[]).includes(value);
}

export async function createBlogCategory(req: Request<object, object, CreateBlogCategoryInput>, res: Response) {
  const blogCategory = await blogCategoryService.createBlogCategory(req.body);
  res.status(201).json({
    success: true,
    message: 'Blog category created successfully',
    data: blogCategory,
  });
}

/** GET /blog-categories?status=active|inactive|blocked */
export async function listBlogCategories(req: Request, res: Response) {
  const {status} = req.query;
  if (status !== undefined && !isValidStatus(status)) {
    throw new ApiError('Status must be active, inactive, or blocked', 400);
  }

  const blogCategories = await blogCategoryService.listBlogCategories({status});
  res.status(200).json({
    success: true,
    message: 'Blog categories fetched successfully',
    data: blogCategories,
  });
}

export async function getBlogCategoryById(req: Request<IdParams>, res: Response) {
  const blogCategory = await blogCategoryService.getBlogCategoryById(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Blog category fetched successfully',
    data: blogCategory,
  });
}

export async function updateBlogCategory(req: Request<IdParams, object, UpdateBlogCategoryInput>, res: Response) {
  const blogCategory = await blogCategoryService.updateBlogCategory(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Blog category updated successfully',
    data: blogCategory,
  });
}

export async function deleteBlogCategory(req: Request<IdParams>, res: Response) {
  const blogCategory = await blogCategoryService.deleteBlogCategory(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Blog category deleted successfully',
    data: blogCategory,
  });
}
