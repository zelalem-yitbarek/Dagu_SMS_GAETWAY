import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { env } from "../../config/env.js";
import { ApiError } from "../../utils/api-error.js";
import { UserModel, userNameCollation, type UserRole } from "./user.model.js";
import type { LoginInput, RegisterInput } from "./user.validator.js";

/** bcrypt cost factor: 12 rounds takes roughly 200-300 ms, slow for attackers, fine for a login */
const SALT_ROUNDS = 12;

/** Compared against when the email is unknown, so a login takes the same time either way */
const DUMMY_HASH = bcrypt.hashSync("dagu-timing-guard", SALT_ROUNDS);

export type TokenPayload = { sub: string; role: UserRole };

/** Turns "0911223344" and "+251911223344" into the same stored form: +251911223344 */
export function normalizePhone(phone: string) {
  return phone.startsWith("0") ? `+251${phone.slice(1)}` : phone;
}

export function signToken(user: { _id: unknown; role: UserRole }) {
  const payload: TokenPayload = { sub: String(user._id), role: user.role };
  return jwt.sign(payload, env.jwtSecret(), {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
}

/** Returns the token's payload, or throws 401 when it is missing, expired or forged */
export function verifyToken(token: string): TokenPayload {
  try {
    const decoded = jwt.verify(token, env.jwtSecret());
    if (typeof decoded === "string" || typeof decoded.sub !== "string") {
      throw new Error("Unexpected token payload");
    }
    return { sub: decoded.sub, role: decoded.role as UserRole };
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new ApiError("Your session has expired, please log in again", 401);
    }
    throw new ApiError("Invalid token, please log in again", 401);
  }
}

export async function registerUser(input: RegisterInput) {
  const phoneNumber = normalizePhone(input.phoneNumber);

  if (await UserModel.exists({ email: input.email })) {
    throw new ApiError("An account with this email already exists", 409);
  }
  if (await UserModel.exists({ phoneNumber })) {
    throw new ApiError("An account with this phone number already exists", 409);
  }
  if (await UserModel.exists({ userName: input.userName }).collation(userNameCollation)) {
    throw new ApiError(`The user name "${input.userName}" is already taken`, 409);
  }

  const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS);

  // Only these fields are saved: confirmPassword is dropped, role/status use their defaults
  const user = await UserModel.create({
    firstName: input.firstName,
    lastName: input.lastName,
    userName: input.userName,
    email: input.email,
    phoneNumber,
    password: hashedPassword,
  });

  return user; // the model's toJSON removes the password hash from the response
}

export async function loginUser(input: LoginInput) {
  const user = await UserModel.findOne({ email: input.email }).select("+password");

  // Always run bcrypt, and give the same answer for "no such email" and "wrong password",
  // so the response can't be used to find out which emails have accounts.
  const passwordMatches = await bcrypt.compare(input.password, user?.password ?? DUMMY_HASH);
  if (!user || !passwordMatches) {
    throw new ApiError("Invalid email or password", 401);
  }

  if (user.status !== "active") {
    throw new ApiError(`This account is ${user.status}, please contact support`, 403);
  }

  return { token: signToken(user), user };
}

export async function getUserById(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError("Invalid user id", 400);
  }
  const user = await UserModel.findById(id);
  if (!user) {
    throw new ApiError("User not found", 404);
  }
  return user;
}
