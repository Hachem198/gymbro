/**
 * User HTTP adapter. Reads the request, calls the service, writes the response.
 * No database access in this file.
 */
import type { Request, Response } from "express";
import { sendSuccess } from "../../utils/respond";
import { getCurrentUser } from "./service";

export async function getMe(_req: Request, res: Response): Promise<void> {
  const user = await getCurrentUser();
  sendSuccess(res, user);
}
