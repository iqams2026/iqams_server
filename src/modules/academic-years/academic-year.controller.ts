import type { Request, Response } from "express";

import { AcademicYearService } from "./academic-year.service.js";
import type { SetCurrentAcademicYearInput } from "./academic-year.schemas.js";

export class AcademicYearController {
  constructor(
    private readonly academicYearService = new AcademicYearService(),
  ) {}

  list = async (req: Request, res: Response) => {
    const result = await this.academicYearService.list(
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  setCurrent = async (req: Request, res: Response) => {
    const result = await this.academicYearService.setCurrent(
      req.body as SetCurrentAcademicYearInput,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}
