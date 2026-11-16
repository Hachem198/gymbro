/**
 * Auth HTTP adapter. Reads the request, calls the service, writes the response.
 * No database access in this file.
 */
import type { Request, Response } from "express";
import { sendSuccess } from "../../utils/respond";
import { loginSchema, parseBody, registerSchema } from "./schemas";
import { login as loginUser, register as registerUser } from "./service";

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