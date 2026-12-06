/**
 * Profile persistence. This is the only profile file that talks to the database.
 * No Express types in this file.
 */
import type { Gender, Goal, Level, Profile } from "@gymbro/models";
import { prisma } from "../../db/client";
import type { Profile as ProfileRecord } from "../../generated/prisma/client";

export type ProfileData = Omit<Profile, "updatedAt">;

function toProfile(record: ProfileRecord): Profile {
  return {
    gender: record.gender as Gender,
    level: record.level as Level,
    goal: record.goal as Goal,
    heightCm: record.heightCm,
    weightKg: record.weightKg,
    yearOfBirth: record.yearOfBirth,
    updatedAt: record.updatedAt.getTime(),
  };
}

export async function findProfileByUserId(
  userId: number,
): Promise<Profile | null> {
  const record = await prisma.profile.findUnique({ where: { userId } });
  return record ? toProfile(record) : null;
}

export async function updateProfileByUserId(
  userId: number,
  data: Partial<ProfileData>,
): Promise<Profile> {
  const record = await prisma.profile.update({ where: { userId }, data });
  return toProfile(record);
}

export async function upsertProfile(
  userId: number,
  data: ProfileData,
): Promise<Profile> {
  const record = await prisma.profile.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });
  return toProfile(record);
}