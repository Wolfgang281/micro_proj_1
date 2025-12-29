import { Router } from "express";
import { registerController } from "../controllers/identity.controller.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import { registerUserSchema } from "../validators/user.validator.js";

const router = Router();

router.post("/register", validateBody(registerUserSchema), registerController);

export default router;
