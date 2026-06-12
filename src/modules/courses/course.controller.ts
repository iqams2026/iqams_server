import type { Request, Response } from "express";

import { CourseService } from "./course.service.js";
import type {
  AssignCourseFacultyInput,
  CourseIdParams,
  CreateCourseInput,
  ListCoursesQuery,
} from "./course.schemas.js";

export class CourseController {
  constructor(private readonly courseService = new CourseService()) {}

  list = async (req: Request, res: Response) => {
    const result = await this.courseService.list(
      res.locals.validatedQuery as ListCoursesQuery,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  };

  listMyCourses = async (req: Request, res: Response) => {
    const result = await this.courseService.listAssignedToFaculty(
      res.locals.validatedQuery as ListCoursesQuery,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  };

  listFacultyOptions = async (req: Request, res: Response) => {
    const result = await this.courseService.listFacultyOptions(
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  create = async (req: Request, res: Response) => {
    const result = await this.courseService.create(
      req.body as CreateCourseInput,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(201).json({
      success: true,
      data: result,
    });
  };

  assignFaculty = async (req: Request, res: Response) => {
    const params = res.locals.validatedParams as CourseIdParams;
    const result = await this.courseService.assignFaculty(
      params.id,
      req.body as AssignCourseFacultyInput,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}
