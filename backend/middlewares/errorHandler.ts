/**
 * Last middleware. Logs the error and responds with JSON.
 * AppError uses its status code. Anything else is a 500.
 * The stack stays in the log, not in the response body.
 */
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";
import { logger } from "../utils/logger";
import { sendFailure } from "../utils/respond";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    logger.error(`${err.statusCode} ${err.message}`);
    sendFailure(res, err.statusCode, err.message);
    return;
  }

  logger.error("unhandled error", err);
  sendFailure(res, 500, "Internal server error");
}
