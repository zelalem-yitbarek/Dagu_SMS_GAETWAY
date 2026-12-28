import {Router} from "express";
import {adminOnly} from "../../middleware/auth.js";
import {validateBody} from "../../middleware/validate.js";
import {createWoreda, deleteWoreda, getWoredaById, listWoredas, updateWoreda} from "./woreda.controller.js";
import {createWoredaSchema, updateWoredaSchema} from "./woreda.validator.js";

export const woredaRouter = Router();

woredaRouter.get("/", listWoredas); // ?subCity=<subCityId>&status=active|inactive|blocked
woredaRouter.post("/", adminOnly, validateBody(createWoredaSchema), createWoreda);
woredaRouter.get("/:id", getWoredaById);
woredaRouter.patch("/:id", adminOnly, validateBody(updateWoredaSchema), updateWoreda);
woredaRouter.delete("/:id", adminOnly, deleteWoreda);