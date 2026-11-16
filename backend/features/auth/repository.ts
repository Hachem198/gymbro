/**
 * Auth persistence. This is the only auth file that will talk to a database.
 * No Express types in this file.
 */
import type { User } from "@gymbro/models";
import { prisma } from "../../db/client";
import type { User as UserRecord } from "../../generated/prisma/client";

export function toUser(record: UserRecord): User {
  return {
    id: String(record.id),
    email: record.email,
    name: record.name,
    createdAt: record.createdAt.getTime(),
  };
}

export async function findUserRecordByEmail(
  email: string,
): Promise<UserRecord | null> {
  return prisma.user.findUnique({ where: { email } });
}

export async function createUserRecord(data: {
  email: string;
  name: string;
  passwordHash: string;
}): Promise<UserRecord> {
  return prisma.user.create({ data });
}
