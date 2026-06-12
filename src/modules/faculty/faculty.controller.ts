import type { Request, Response } from "express";

import { FacultyService } from "./faculty.service.js";
import type {
  CreateFacultyInput,
  ListFacultyQuery,
  SendFacultyOtpInput,
  VerifyFacultyOtpInput,
} from "./faculty.schemas.js";

export class FacultyController {
  constructor(private readonly facultyService = new FacultyService()) {}

  list = async (req: Request, res: Response) => {
    const result = await this.facultyService.list(
      res.locals.validatedQuery as ListFacultyQuery,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  };

  sendOtp = async (req: Request, res: Response) => {
    const result = await this.facultyService.sendOtp(
      req.body as SendFacultyOtpInput,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  verifyOtp = async (req: Request, res: Response) => {
    const result = await this.facultyService.verifyOtp(
      req.body as VerifyFacultyOtpInput,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  create = async (req: Request, res: Response) => {
    const result = await this.facultyService.create(
      req.body as CreateFacultyInput,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(201).json({
      success: true,
      data: result,
    });
  };
}
