import { Router } from "express";

import { validateBody } from "../../middleware/validate-request.js";
import { AuthController } from "./auth.controller.js";
import {
  loginSchema,
  resetForgotPasswordSchema,
  sendForgotPasswordOtpSchema,
  verifyForgotPasswordOtpSchema,
} from "./auth.schemas.js";

const authRouter = Router();
const authController = new AuthController();

authRouter.post("/login", validateBody(loginSchema), authController.login);
authRouter.post(
  "/forgot-password/send-otp",
  validateBody(sendForgotPasswordOtpSchema),
  authController.sendForgotPasswordOtp,
);
authRouter.post(
  "/forgot-password/verify-otp",
  validateBody(verifyForgotPasswordOtpSchema),
  authController.verifyForgotPasswordOtp,
);
authRouter.post(
  "/forgot-password/reset-password",
  validateBody(resetForgotPasswordSchema),
  authController.resetForgotPassword,
);

export { authRouter };
