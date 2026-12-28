import type { RequestHandler } from "express";
import { ApiError } from "../utils/api-error.js";
import { getUserById, verifyToken } from "../modules/users/user.service.js";
import type { UserRole } from "../modules/users/user.model.js";

/**
 * Requires "Authorization: Bearer <token>" from POST /api/v1/auth/login.
 * On success the logged-in user is available as res.locals.user.
 * A blocked or deleted user is refused even if their token has not expired yet.
 */
export const requireAuth: RequestHandler = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new ApiError("You must be logged in: send Authorization: Bearer <token>", 401);
  }

  const { sub } = verifyToken(header.slice("Bearer ".length).trim());
  const user = await getUserById(sub).catch(() => {
    throw new ApiError("This account no longer exists, please log in again", 401);
  });
  if (user.status !== "active") {
    throw new ApiError(`This account is ${user.status}, please contact support`, 403);
  }

  res.locals.user = user;
  next();
};

/** Use after requireAuth, e.g. router.post("/", requireAuth, requireRole("admin"), handler) */
export const requireRole =
  (...roles: UserRole[]): RequestHandler =>
  (_req, res, next) => {
    if (!roles.includes(res.locals.user?.role)) {
      throw new ApiError("You do not have permission to do this", 403);
    }
    next();
  };

/**
 * For routes that change data (create / update / delete): a logged-in admin only.
 * No token -> 401, a normal user's token -> 403.
 */
export const adminOnly: RequestHandler[] = [requireAuth, requireRole("admin")];
