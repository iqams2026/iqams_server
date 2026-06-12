import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.middleware.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../../middleware/validate-request.js";
import { CourseController } from "./course.controller.js";
import {
  assignCourseFacultySchema,
  courseIdParamsSchema,
  createCourseSchema,
  listCoursesQuerySchema,
} from "./course.schemas.js";

const courseRouter = Router();
const courseController = new CourseController();

courseRouter.get(
  "/my",
  requireAuth,
  requireRole("FACULTY"),
  validateQuery(listCoursesQuerySchema),
  courseController.listMyCourses,
);

courseRouter.use(requireAuth, requireRole("HOD"));

courseRouter.get(
  "/faculty-options",
  courseController.listFacultyOptions,
);

courseRouter.get(
  "/",
  validateQuery(listCoursesQuerySchema),
  courseController.list,
);

courseRouter.post(
  "/",
  validateBody(createCourseSchema),
  courseController.create,
);

courseRouter.patch(
  "/:id/faculty",
  validateParams(courseIdParamsSchema),
  validateBody(assignCourseFacultySchema),
  courseController.assignFaculty,
);

export { courseRouter };
