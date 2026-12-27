import {Router} from "express";
import {validateBody} from "../../middleware/validate.js";
import {requireAuth} from "../../middleware/auth.js";
import {login, me, register} from "./user.controller.js";
import {loginSchema, registerSchema} from "./user.validator.js";

export const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), register);
authRouter.post("/login", validateBody(loginSchema), login);
authRouter.get("/me", requireAuth, me); // Authorization: Bearer <token>
