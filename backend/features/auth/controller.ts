/**
 * Auth HTTP adapter. Reads the request, calls the service, writes the response.
 * No database access in this file.
 */
import type { Request, Response } from "express";
import { sendSuccess } from "../../utils/respond";
import {
  forgotPasswordSchema,
  loginSchema,
  parseBody,
  registerSchema,
  resetPasswordSchema,
} from "./schemas";
import {
  login as loginUser,
  register as registerUser,
  requestPasswordReset,
  resetPassword as resetUserPassword,
} from "./service";

export async function register(req: Request, res: Response): Promise<void> {
  const input = parseBody(registerSchema, req.body);
  const result = await registerUser(input);
  sendSuccess(res, result, 201);
}

export async function login(req: Request, res: Response): Promise<void> {
  const input = parseBody(loginSchema, req.body);
  const result = await loginUser(input);
  sendSuccess(res, result);
}

export async function logout(_req: Request, res: Response): Promise<void> {
  sendSuccess(res, { message: "Logged out successfully" });
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const input = parseBody(forgotPasswordSchema, req.body);
  sendSuccess(res, await requestPasswordReset(input.email));
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const input = parseBody(resetPasswordSchema, req.body);
  sendSuccess(res, await resetUserPassword(input));
}