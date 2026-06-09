import type { Request, Response } from "express";

import { DepartmentService } from "./department.service.js";
import type {
  CreateDepartmentInput,
  DepartmentIdParams,
  ListDepartmentsQuery,
  UpdateDepartmentInput,
} from "./department.schemas.js";

export class DepartmentController {
  constructor(
    private readonly departmentService = new DepartmentService(),
  ) {}

  list = async (req: Request, res: Response) => {
    const result = await this.departmentService.list(
      res.locals.validatedQuery as ListDepartmentsQuery,
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  };

  listOptions = async (req: Request, res: Response) => {
    const result = await this.departmentService.listOptions(
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  create = async (req: Request, res: Response) => {
    const result = await this.departmentService.create(
      req.body as CreateDepartmentInput,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(201).json({
      success: true,
      data: result,
    });
  };

  update = async (req: Request, res: Response) => {
    const params = res.locals.validatedParams as DepartmentIdParams;
    const result = await this.departmentService.update(
      params.id,
      req.body as UpdateDepartmentInput,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  delete = async (req: Request, res: Response) => {
    const params = res.locals.validatedParams as DepartmentIdParams;
    const result = await this.departmentService.delete(
      params.id,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}
