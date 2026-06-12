import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.middleware.js";
import { validateBody } from "../../middleware/validate-request.js";
import { AcademicYearController } from "./academic-year.controller.js";
import { setCurrentAcademicYearSchema } from "./academic-year.schemas.js";

const academicYearRouter = Router();
const academicYearController = new AcademicYearController();

academicYearRouter.use(requireAuth);

academicYearRouter.get("/", academicYearController.list);

academicYearRouter.put(
  "/current",
  requireRole("IQAC"),
  validateBody(setCurrentAcademicYearSchema),
  academicYearController.setCurrent,
);

export { academicYearRouter };
