/**
 * Auth HTTP adapter. Reads the request, calls the service, writes the response.
 * No database access in this file.
 */
import type { Request, Response } from "express";
import { sendSuccess } from "../../utils/respond";
import { login as loginUser } from "./service";

export async function login(req: Request, res: Response): Promise<void> {
  const body = (req.body ?? {}) as { email?: string; password?: string };
  const user = await loginUser({
    email: body.email ?? "",
    password: body.password ?? "",
  });
  sendSuccess(res, user);
}
