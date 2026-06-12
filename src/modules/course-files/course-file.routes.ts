import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.middleware.js";
import {
  validateBody,
  validateQuery,
  validateParams,
} from "../../middleware/validate-request.js";
import { CourseFileController } from "./course-file.controller.js";
import {
  courseOutcomeIdParamsSchema,
  courseOutcomeQuerySchema,
  createCourseOutcomeSchema,
  courseFileQuerySchema,
  updateCourseOutcomeSchema,
  upsertCourseFileSchema,
} from "./course-file.schemas.js";

const courseFileRouter = Router();
const courseFileController = new CourseFileController();

courseFileRouter.use(requireAuth, requireRole("FACULTY"));

courseFileRouter.get(
  "/outcomes",
  validateQuery(courseOutcomeQuerySchema),
  courseFileController.listCourseOutcomes,
);

courseFileRouter.post(
  "/outcomes",
  validateBody(createCourseOutcomeSchema),
  courseFileController.createCourseOutcome,
);

courseFileRouter.patch(
  "/outcomes/:id",
  validateParams(courseOutcomeIdParamsSchema),
  validateBody(updateCourseOutcomeSchema),
  courseFileController.updateCourseOutcome,
);

courseFileRouter.delete(
  "/outcomes/:id",
  validateParams(courseOutcomeIdParamsSchema),
  courseFileController.deleteCourseOutcome,
);

courseFileRouter.get(
  "/",
  validateQuery(courseFileQuerySchema),
  courseFileController.get,
);

courseFileRouter.put(
  "/",
  validateBody(upsertCourseFileSchema),
  courseFileController.upsert,
);

export { courseFileRouter };
