import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.middleware.js";
import {
  validateBody,
  validateQuery,
} from "../../middleware/validate-request.js";
import { FacultyController } from "./faculty.controller.js";
import {
  createFacultySchema,
  listFacultyQuerySchema,
  sendFacultyOtpSchema,
  verifyFacultyOtpSchema,
} from "./faculty.schemas.js";

const facultyRouter = Router();
const facultyController = new FacultyController();

facultyRouter.use(requireAuth, requireRole("HOD"));

facultyRouter.post(
  "/send-otp",
  validateBody(sendFacultyOtpSchema),
  facultyController.sendOtp,
);

facultyRouter.post(
  "/verify-otp",
  validateBody(verifyFacultyOtpSchema),
  facultyController.verifyOtp,
);

facultyRouter.get(
  "/",
  validateQuery(listFacultyQuerySchema),
  facultyController.list,
);

facultyRouter.post(
  "/",
  validateBody(createFacultySchema),
  facultyController.create,
);

export { facultyRouter };
