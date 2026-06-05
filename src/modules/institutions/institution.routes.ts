import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.middleware.js";
import {
  validateBody,
  validateQuery,
} from "../../middleware/validate-request.js";
import { InstitutionController } from "./institution.controller.js";
import {
  createInstitutionSchema,
  listInstitutionsQuerySchema,
  sendIqacOtpSchema,
  verifyIqacOtpSchema,
} from "./institution.schemas.js";

const institutionRouter = Router();
const institutionController = new InstitutionController();

institutionRouter.use(requireAuth, requireRole("ADMINISTRATOR"));

institutionRouter.post(
  "/iqac/send-otp",
  validateBody(sendIqacOtpSchema),
  institutionController.sendIqacOtp,
);

institutionRouter.post(
  "/iqac/verify-otp",
  validateBody(verifyIqacOtpSchema),
  institutionController.verifyIqacOtp,
);

institutionRouter.get(
  "/",
  validateQuery(listInstitutionsQuerySchema),
  institutionController.list,
);

institutionRouter.post(
  "/",
  validateBody(createInstitutionSchema),
  institutionController.create,
);

export { institutionRouter };
