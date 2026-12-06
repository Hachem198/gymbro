/**
 * Profile HTTP adapter. Reads the request, calls the service, writes the response.
 * No database access in this file.
 */
import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { sendSuccess } from "../../utils/respond";
import { parseBody } from "../auth/schemas";
import { profileSchema, profileUpdateSchema } from "./schemas";
import { getProfile, saveProfile, updateProfile } from "./service";

function currentUserId(req: Request): number {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }
  return req.user.id;
}

export async function getMyProfile(req: Request, res: Response): Promise<void> {
  const profile = await getProfile(currentUserId(req));
  sendSuccess(res, profile);
}

export async function saveMyProfile(req: Request, res: Response): Promise<void> {
  const input = parseBody(profileSchema, req.body);
  const profile = await saveProfile(currentUserId(req), input);
  sendSuccess(res, profile);
}

export async function updateMyProfile(
  req: Request,
  res: Response,
): Promise<void> {
  const input = parseBody(profileUpdateSchema, req.body);
  const profile = await updateProfile(currentUserId(req), input);
  sendSuccess(res, profile);
}