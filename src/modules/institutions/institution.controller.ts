import type { Request, Response } from "express";

import { InstitutionService } from "./institution.service.js";
import type {
  CreateInstitutionInput,
  ListInstitutionsQuery,
} from "./institution.schemas.js";

export class InstitutionController {
  constructor(
    private readonly institutionService = new InstitutionService(),
  ) {}

  list = async (req: Request, res: Response) => {
    const result = await this.institutionService.list(
      res.locals.validatedQuery as ListInstitutionsQuery,
    );

    res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  };

  create = async (req: Request, res: Response) => {
    const result = await this.institutionService.create(
      req.body as CreateInstitutionInput,
      req.user?.id ?? "",
    );

    res.status(201).json({
      success: true,
      data: result,
    });
  };

  sendIqacOtp = async (req: Request, res: Response) => {
    const result = await this.institutionService.sendIqacOtp(req.body);

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  verifyIqacOtp = async (req: Request, res: Response) => {
    const result = await this.institutionService.verifyIqacOtp(req.body);

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}
