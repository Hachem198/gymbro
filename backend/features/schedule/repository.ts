/**
 * Schedule persistence. This is the only schedule file that talks to the database.
 * Plan workouts have no user id: ownership is checked through the plan.
 */
import { prisma } from "../../db/client";

export async function findWorkoutsInRange(
  userId: number,
  from: string,
  to: string,
) {
  return prisma.planWorkout.findMany({
    where: {
      plan: { userId },
      date: {
        gte: new Date(`${from}T00:00:00Z`),
        lte: new Date(`${to}T00:00:00Z`),
      },
    },
    orderBy: [{ date: "asc" }, { id: "asc" }],
  });
}

export async function findWorkoutWithExercises(userId: number, id: number) {
  return prisma.planWorkout.findFirst({
    where: { id, plan: { userId } },
    include: {
      exercises: {
        include: { exercise: true },
        orderBy: { position: "asc" },
      },
    },
  });
}

export async function setWorkoutCompleted(
  userId: number,
  id: number,
  completed: boolean,
): Promise<boolean> {
  const result = await prisma.planWorkout.updateMany({
    where: { id, plan: { userId } },
    data: { completed },
  });
  return result.count > 0;
}