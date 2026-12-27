import type { Request, Response } from "express";
import * as userService from "./user.service.js";
import type { LoginInput, RegisterInput } from "./user.validator.js";

// The request body is already validated by validateBody(...) in the routes;
// Express 5 sends thrown errors to the error handler.

export const register = async (req: Request<object, object, RegisterInput>, res: Response) => {
  const user = await userService.registerUser(req.body);
  res.status(201).json({
    success: true,
    message: "Account created successfully",
    data: user,
  });
};

export const login = async (req: Request<object, object, LoginInput>, res: Response) => {
  const { token, user } = await userService.loginUser(req.body);
  res.status(200).json({
    success: true,
    message: "Logged in successfully",
    data: { token, user },
  });
};

/** Who am I? Needs the token from login (see requireAuth) */
export const me = (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "User fetched successfully",
    data: res.locals.user,
  });
};
