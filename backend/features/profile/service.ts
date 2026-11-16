/**
 * Profile business rules. Calls the repository. Does not touch req or res.
 */
import type { Profile } from "@gymbro/models";
import { AppError } from "../../utils/AppError";
import {
  findProfileByUserId,
  upsertProfile,
  type ProfileData,
} from "./repository";

export async function getProfile(userId: number): Promise<Profile> {
  const profile = await findProfileByUserId(userId);
  if (!profile) {
    throw new AppError(404, "Profile not found");
  }
  return profile;
}

export async function saveProfile(
  userId: number,
  data: ProfileData,
): Promise<Profile> {
  return upsertProfile(userId, data);
}