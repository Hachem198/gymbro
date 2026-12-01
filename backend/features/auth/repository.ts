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

export async function createPasswordReset(data: {
  userId: number;
  codeHash: string;
  expiresAt: Date;
}) {
  // un seul code actif par utilisateur : on supprime les anciens
  return prisma.$transaction([
    prisma.passwordReset.deleteMany({ where: { userId: data.userId } }),
    prisma.passwordReset.create({ data }),
  ]);
}

export async function findLatestPasswordReset(userId: number) {
  return prisma.passwordReset.findFirst({
    where: { userId, usedAt: null },
    orderBy: { createdAt: "desc" },
  });
}

export async function resetPasswordRecord(
  userId: number,
  resetId: number,
  passwordHash: string,
) {
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
    prisma.passwordReset.update({
      where: { id: resetId },
      data: { usedAt: new Date() },
    }),
  ]);
}