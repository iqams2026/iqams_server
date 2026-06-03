import { Router } from "express";

import { validateBody } from "../../middleware/validate-request.js";
import { AuthController } from "./auth.controller.js";
import { loginSchema } from "./auth.schemas.js";

const authRouter = Router();
const authController = new AuthController();

authRouter.post("/login", validateBody(loginSchema), authController.login);

export { authRouter };
