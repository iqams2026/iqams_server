import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.middleware.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../../middleware/validate-request.js";
import { HodController } from "./hod.controller.js";
import {
  createHodSchema,
  hodIdParamsSchema,
  listHodsQuerySchema,
  sendHodOtpSchema,
  updateHodSchema,
  updateHodStatusSchema,
  verifyHodOtpSchema,
} from "./hod.schemas.js";

const hodRouter = Router();
const hodController = new HodController();

hodRouter.use(requireAuth, requireRole("IQAC"));

hodRouter.get(
  "/departments",
  hodController.listDepartmentOptions,
);

hodRouter.post(
  "/send-otp",
  validateBody(sendHodOtpSchema),
  hodController.sendOtp,
);

hodRouter.post(
  "/verify-otp",
  validateBody(verifyHodOtpSchema),
  hodController.verifyOtp,
);

hodRouter.get(
  "/",
  validateQuery(listHodsQuerySchema),
  hodController.list,
);

hodRouter.post(
  "/",
  validateBody(createHodSchema),
  hodController.create,
);

hodRouter.patch(
  "/:id",
  validateParams(hodIdParamsSchema),
  validateBody(updateHodSchema),
  hodController.update,
);

hodRouter.patch(
  "/:id/status",
  validateParams(hodIdParamsSchema),
  validateBody(updateHodStatusSchema),
  hodController.updateStatus,
);

export { hodRouter };
