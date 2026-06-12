import type { Request, Response } from "express";

import { HodService } from "./hod.service.js";
import type {
  CreateHodInput,
  HodIdParams,
  ListHodsQuery,
  SendHodOtpInput,
  UpdateHodInput,
  UpdateHodStatusInput,
  VerifyHodOtpInput,
} from "./hod.schemas.js";

export class HodController {
  constructor(private readonly hodService = new HodService()) {}

  list = async (req: Request, res: Response) => {
    const result = await this.hodService.list(
      res.locals.validatedQuery as ListHodsQuery,
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  };

  listDepartmentOptions = async (req: Request, res: Response) => {
    const result = await this.hodService.listDepartmentOptions(
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  sendOtp = async (req: Request, res: Response) => {
    const result = await this.hodService.sendOtp(req.body as SendHodOtpInput);

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  verifyOtp = async (req: Request, res: Response) => {
    const result = await this.hodService.verifyOtp(
      req.body as VerifyHodOtpInput,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  create = async (req: Request, res: Response) => {
    const result = await this.hodService.create(
      req.body as CreateHodInput,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(201).json({
      success: true,
      data: result,
    });
  };

  update = async (req: Request, res: Response) => {
    const params = res.locals.validatedParams as HodIdParams;
    const result = await this.hodService.update(
      params.id,
      req.body as UpdateHodInput,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  updateStatus = async (req: Request, res: Response) => {
    const params = res.locals.validatedParams as HodIdParams;
    const body = req.body as UpdateHodStatusInput;
    const result = await this.hodService.updateStatus(
      params.id,
      body.isActive,
      req.user?.id ?? "",
      req.user?.institutionId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}
