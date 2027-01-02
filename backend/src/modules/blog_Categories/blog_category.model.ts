import {Schema, model, Document} from 'mongoose';

export const BLOG_CATEGORY_STATUSES = ['active', 'inactive', 'blocked'] as const;

export const blogCategoryNameCollation = {locale:'en',strength:2} as const;

const blogCategorySchema = new Schema({
    name:{
        type:String,
        required:[true,'Name is required'],
        trim:true,
        unique:[true,'Name must be unique'],
    },
    url:{
        type:String,
        required:[true,'URL is required'],
        trim:true,
        unique:[true,'URL must be unique'],
    },
    status:{
        type:String,
        enum:{values:BLOG_CATEGORY_STATUSES,message:'Status must be active, inactive or blocked'},
        default:'active',
    },
},{timestamps:true
});

export type BlogCategory = Document & {
    name:string;
    url:string;
    status:(typeof BLOG_CATEGORY_STATUSES)[number];
};

export type BlogCategoryStatus = (typeof BLOG_CATEGORY_STATUSES)[number];

export const BlogCategoryModel = model<BlogCategory>('BlogCategory',blogCategorySchema);
export default BlogCategoryModel;