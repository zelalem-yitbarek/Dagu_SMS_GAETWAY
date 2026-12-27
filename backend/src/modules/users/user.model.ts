import { Schema, model, type InferSchemaType } from "mongoose";

export const USER_STATUSES=["active","inactive","blocked"]as const;
export const USER_ROLES=["admin","user"]as const;

const userSchema = new Schema({
    firstName:{
        type:String,
        required:[true,"First name is required"],
        trim:true,
    },
    lastName:{
        type:String,
        required:[true,"Last name is required"],
        trim:true,
    },
    userName:{
        type:String,
        required:[true,"User name is required"],
        trim:true,
    },
    email:{
        type:String,
        required:[true,"Email is required"],
        unique:[true,"Email must be unique"],
        trim:true,
        lowercase:true,
    },
    phoneNumber:{
        type:String,
        required:[true,"Phone number is required"],
        unique:[true,"Phone number must be unique"],
        trim:true,
    },
    // Stores the bcrypt hash, never the plain password (length rules live in user.validator.ts).
    // Not trimmed (spaces are part of a password) and left out of queries unless asked for
    // with .select("+password").
    password:{
        type:String,
        required:[true,"Password is required"],
        select:false,
    },
    role:{
        type:String,
        enum:{values:USER_ROLES,message:"Role must be admin or user"},
        default:"user",
    },
    status:{
        type:String,
        enum:{values:USER_STATUSES,message:"Status must be active, inactive or blocked"},
        default:"active",
    }
},{
    timestamps:true,
    toJSON:{
        // Never send the password hash in an API response, even if it was selected
        transform:(_doc,ret:Record<string,unknown>)=>{
            delete ret.password;
            return ret;
        },
    },
});

export const userNameCollation={locale:"en",strength:2} as const;

// "Abebe" and "abebe" count as the same user name
userSchema.index({userName:1},{unique:true,collation:userNameCollation});

export type User=InferSchemaType<typeof userSchema>;
export type UserStatus=(typeof USER_STATUSES)[number];
export type UserRole=(typeof USER_ROLES)[number];

// Model name stays "User" (collection "users"), same as the previous JavaScript backend
export const UserModel=model("User",userSchema);