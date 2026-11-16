/**
 * Protects private routes. Reads "Authorization: Bearer <token>", verifies it,
 * and sets req.user.id. Never trust a user id sent in the body or the URL.
 */
import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../features/auth/token";
import { AppError } from "../utils/AppError";

declare global {
  namespace Express {
    interface Request {
      user?: { id: number };
    }
  }
}

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    next(new AppError(401, "Authentication required"));
    return;
  }

  try {
    req.user = { id: verifyAccessToken(header.slice("Bearer ".length)) };
    next();
  } catch {
    next(new AppError(401, "Invalid or expired token"));
  }
}