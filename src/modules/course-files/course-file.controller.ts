import type { Request, Response } from "express";

import { CourseFileService } from "./course-file.service.js";
import type {
  CreateCourseOutcomeInput,
  CourseFileQuery,
  CourseOutcomeIdParams,
  CourseOutcomeQuery,
  UpdateCourseOutcomeInput,
  UpsertCourseFileInput,
} from "./course-file.schemas.js";

export class CourseFileController {
  constructor(private readonly courseFileService = new CourseFileService()) {}

  get = async (req: Request, res: Response) => {
    const result = await this.courseFileService.get(
      res.locals.validatedQuery as CourseFileQuery,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  upsert = async (req: Request, res: Response) => {
    const result = await this.courseFileService.upsert(
      req.body as UpsertCourseFileInput,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  listCourseOutcomes = async (req: Request, res: Response) => {
    const result = await this.courseFileService.listCourseOutcomes(
      res.locals.validatedQuery as CourseOutcomeQuery,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  createCourseOutcome = async (req: Request, res: Response) => {
    const result = await this.courseFileService.createCourseOutcome(
      req.body as CreateCourseOutcomeInput,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(201).json({
      success: true,
      data: result,
    });
  };

  updateCourseOutcome = async (req: Request, res: Response) => {
    const params = res.locals.validatedParams as CourseOutcomeIdParams;
    const result = await this.courseFileService.updateCourseOutcome(
      params.id,
      req.body as UpdateCourseOutcomeInput,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  deleteCourseOutcome = async (req: Request, res: Response) => {
    const params = res.locals.validatedParams as CourseOutcomeIdParams;
    const result = await this.courseFileService.deleteCourseOutcome(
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
