import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.middleware.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../../middleware/validate-request.js";
import { DepartmentController } from "./department.controller.js";
import {
  createDepartmentSchema,
  departmentIdParamsSchema,
  listDepartmentsQuerySchema,
  updateDepartmentSchema,
} from "./department.schemas.js";

const departmentRouter = Router();
const departmentController = new DepartmentController();

departmentRouter.use(requireAuth, requireRole("IQAC"));

departmentRouter.get("/options", departmentController.listOptions);

departmentRouter.get(
  "/",
  validateQuery(listDepartmentsQuerySchema),
  departmentController.list,
);

departmentRouter.post(
  "/",
  validateBody(createDepartmentSchema),
  departmentController.create,
);

departmentRouter.patch(
  "/:id",
  validateParams(departmentIdParamsSchema),
  validateBody(updateDepartmentSchema),
  departmentController.update,
);

departmentRouter.delete(
  "/:id",
  validateParams(departmentIdParamsSchema),
  departmentController.delete,
);

export { departmentRouter };
