import type { ErrorRequestHandler } from "express";

import { ApiError } from "../common/errors/api-error.js";

export const errorMiddleware: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
    });
    return;
  }

  const statusCode =
    typeof err?.statusCode === "number" ? err.statusCode : 500;
  const code = typeof err?.code === "string" ? err.code : "INTERNAL_ERROR";
  const message =
    typeof err?.message === "string" ? err.message : "Internal server error";

  res.status(statusCode).json({
    success: false,
    message,
    code,
  });
};
