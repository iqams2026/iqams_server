import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

export function validateBody<TSchema extends ZodType>(schema: TSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next({
        statusCode: 422,
        code: "VALIDATION_ERROR",
        message: result.error.issues[0]?.message ?? "Invalid request body",
      });
    }

    req.body = result.data;
    return next();
  };
}

export function validateQuery<TSchema extends ZodType>(schema: TSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return next({
        statusCode: 422,
        code: "VALIDATION_ERROR",
        message: result.error.issues[0]?.message ?? "Invalid query parameters",
      });
    }

    res.locals.validatedQuery = result.data;
    return next();
  };
}

export function validateParams<TSchema extends ZodType>(schema: TSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      return next({
        statusCode: 422,
        code: "VALIDATION_ERROR",
        message: result.error.issues[0]?.message ?? "Invalid route parameters",
      });
    }

    res.locals.validatedParams = result.data;
    return next();
  };
}
