/**
 * Profile business rules. Calls the repository. Does not touch req or res.
 */
import type { Profile } from "@gymbro/models";
import { AppError } from "../../utils/AppError";
import { logger } from "../../utils/logger";
import {
  findProfileByUserId,
  updateProfileByUserId,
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

export async function updateProfile(
  userId: number,
  data: Partial<ProfileData>,
): Promise<Profile> {
  const current = await findProfileByUserId(userId);
  if (!current) {
    logger.error(`profile update failed, profile missing user ${userId}`);
    throw new AppError(404, "Profile not found");
  }

  const changed = (Object.keys(data) as (keyof ProfileData)[]).filter(
    (key) => data[key] !== undefined && data[key] !== current[key],
  );
  if (changed.length === 0) {
    logger.info(`profile update user ${userId} has no changes`);
    return current;
  }
  logger.info(`updating profile user ${userId} fields ${changed.join(", ")}`);

  try {
    const updated = await updateProfileByUserId(userId, data);
    logger.info(`updated profile user ${userId}`);
    return updated;
  } catch (error) {
    logger.error(`profile update failed user ${userId}`, error);
    throw error;
  }
}
