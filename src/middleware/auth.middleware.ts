import type { NextFunction, Request, Response } from "express";

import { verifyApiToken } from "../utils/api-token.js";

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const [scheme, token] = req.header("authorization")?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    return next({
      statusCode: 401,
      code: "UNAUTHORIZED",
      message: "Authentication required",
    });
  }

  const payload = verifyApiToken(token);

  if (!payload) {
    return next({
      statusCode: 401,
      code: "UNAUTHORIZED",
      message: "Authentication required",
    });
  }

  req.user = {
    id: payload.id,
    institutionId: payload.institutionId ?? null,
    role: payload.role,
  };

  return next();
}

export function requireRole(role: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (req.user?.role !== role) {
      return next({
        statusCode: 403,
        code: "FORBIDDEN",
        message: "Insufficient permissions",
      });
    }

    return next();
  };
}
