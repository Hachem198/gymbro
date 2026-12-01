/**
 * Goals persistence. This is the only goals file that talks to the database.
 */
import { prisma } from "../../db/client";
import type { CreateGoalInput } from "./schemas";

export async function insertGoal(userId: number, input: CreateGoalInput) {
  return prisma.customGoal.create({
    data: {
      userId,
      title: input.title,
      unit: input.unit ?? null,
      targetValue: input.targetValue,
      startDate: new Date(`${input.startDate}T00:00:00Z`),
      endDate: new Date(`${input.endDate}T00:00:00Z`),
    },
  });
}

export async function listGoalsByUser(userId: number) {
  return prisma.customGoal.findMany({
    where: { userId },
    orderBy: [{ endDate: "asc" }, { id: "asc" }],
  });
}

export async function setGoalProgress(
  userId: number,
  id: number,
  currentValue: number,
) {
  const result = await prisma.customGoal.updateMany({
    where: { id, userId },
    data: { currentValue },
  });
  if (result.count === 0) return null;
  return prisma.customGoal.findFirst({ where: { id, userId } });
}

export async function deleteGoalForUser(
  userId: number,
  id: number,
): Promise<boolean> {
  const result = await prisma.customGoal.deleteMany({ where: { id, userId } });
  return result.count > 0;
}