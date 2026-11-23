import { NextFunction, Request, Response } from "express";
import { logger } from "../lib/logger.js";
import { ApiError } from "./api-error.js";

export const globalError = (
  err: ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const status = err.status || 500;
  if (status >= 500) logger.error(err);

  // Don't leak internals of unexpected errors to the client.
  const message =
    err instanceof ApiError ? err.message : "Something went wrong!";

  res.status(status).send({
    message,
    ...(err.code ? { code: err.code, details: err.details ?? {} } : {}),
  });
};

export const notFoundError = (_req: Request, res: Response) => {
  res.status(404).send({ message: "route not found" });
};
