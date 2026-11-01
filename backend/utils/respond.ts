/**
 * Writes the shared ApiResponse envelope and ends the request.
 * Controllers call this instead of res.json so every route uses the same shape.
 */
import { apiFailure, apiSuccess } from "@fitness-buddy/models";
import type { Response } from "express";

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
): void {
  res.status(statusCode).json(apiSuccess(data));
}

export function sendFailure(
  res: Response,
  statusCode: number,
  message: string,
): void {
  res.status(statusCode).json(apiFailure(statusCode, message));
}
