/**
 * Goals persistence. This is the only goals file that talks to the database.
 */
import type { UserAnthropometrics } from "@gymbro/models";
import { prisma } from "../../db/client";

export type GoalWrite = {
  title: string;
  unit: string | null;
  metric: string;
  recurrence: string | null;
  targetValue: number;
  startDate: string;
  endDate: string | null;
};

function toDate(value: string): Date {
  return new Date(`${value}T00:00:00Z`);
}

export async function insertGoal(userId: number, input: GoalWrite) {
  return prisma.customGoal.create({
    data: {
      userId,
      title: input.title,
      unit: input.unit,
      metric: input.metric,
      recurrence: input.recurrence,
      targetValue: input.targetValue,
      startDate: toDate(input.startDate),
      endDate: input.endDate ? toDate(input.endDate) : null,
    },
  });
}

export async function listGoalsByUser(userId: number) {
  return prisma.customGoal.findMany({
    where: { userId },
    orderBy: [{ endDate: "asc" }, { id: "asc" }],
  });
}

export async function findGoalForUser(userId: number, id: number) {
  return prisma.customGoal.findFirst({ where: { id, userId } });
}

export async function updateGoal(userId: number, id: number, input: GoalWrite) {
  const result = await prisma.customGoal.updateMany({
    where: { id, userId },
    data: {
      title: input.title,
      unit: input.unit,
      metric: input.metric,
      recurrence: input.recurrence,
      targetValue: input.targetValue,
      startDate: toDate(input.startDate),
      endDate: input.endDate ? toDate(input.endDate) : null,
    },
  });
  if (result.count === 0) return null;
  return prisma.customGoal.findFirst({ where: { id, userId } });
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

export async function findWorkoutsWithExercisesInRange(
  userId: number,
  from: string,
  to: string,
) {
  return prisma.planWorkout.findMany({
    where: {
      plan: { userId },
      date: {
        gte: toDate(from),
        lte: toDate(to),
      },
    },
    select: {
      id: true,
      date: true,
      type: true,
      durationMin: true,
      completed: true,
      exercises: {
        select: {
          exerciseId: true,
          isCompleted: true,
          performedReps: true,
          performedWeights: true,
        },
      },
    },
  });
}

export async function findProfileAnthropometrics(
  userId: number,
): Promise<UserAnthropometrics | undefined> {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: { heightCm: true, weightKg: true, gender: true },
  });
  if (!profile) return undefined;
  return {
    heightCm: profile.heightCm,
    weightKg: profile.weightKg,
    gender: profile.gender === "female" ? "female" : "male",
  };
}
