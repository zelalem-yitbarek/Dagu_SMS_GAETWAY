import {z} from 'zod';

const firstName = z.string({error:"First Name is required"}).trim()
  .min(2,"First Name must be at least 2 characters")
  .max(50,"First Name cannot exceed 50 characters");

const lastName = z.string({error:"Last Name is required"}).trim()
  .min(2,"Last Name must be at least 2 characters")
  .max(50,"Last Name cannot exceed 50 characters");

const userName = z.string({error:"User Name is required"}).trim()
  .min(3,"User Name must be at least 3 characters")
  .max(30,"User Name cannot exceed 30 characters")
  .regex(/^[a-zA-Z0-9._]+$/,"User Name can only contain letters, numbers, dots and underscores");

const email = z.string({error:"Email is required"}).trim().toLowerCase()
  .pipe(z.email("Email must be a valid email address"));

// Ethiopian mobile numbers: 09XXXXXXXX, 07XXXXXXXX, +2519XXXXXXXX or +2517XXXXXXXX
const phoneNumber = z.string({error:"Phone Number is required"}).trim()
  .regex(/^(\+251|0)[79]\d{8}$/,"Phone Number must be a valid Ethiopian number, e.g. 0911223344 or +251911223344");

// bcrypt only uses the first 72 bytes, so longer passwords are rejected instead of silently cut
const password = z.string({error:"Password is required"})
  .min(8,"Password must be at least 8 characters")
  .max(72,"Password cannot exceed 72 characters")
  .regex(/[A-Za-z]/,"Password must contain at least one letter")
  .regex(/\d/,"Password must contain at least one number");

// role and status are not accepted here: a new account is always a normal, active user,
// so nobody can register themselves as an admin.
export const registerSchema = z.object({
  firstName,
  lastName,
  userName,
  email,
  phoneNumber,
  password,
  confirmPassword: z.string({error:"Confirm Password is required"}),
}).refine((data)=>data.password===data.confirmPassword,{
  error:"Passwords do not match",
  path:["confirmPassword"],
});

// Login only checks that something was sent; the password rules above are not repeated here,
// so a wrong password gets the same "Invalid email or password" answer as any other.
export const loginSchema = z.object({
  email,
  password: z.string({error:"Password is required"}).min(1,"Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
