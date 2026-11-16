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

export async function setExerciseCompleted(
  userId: number,
  workoutId: number,
  exerciseId: string,
  isCompleted: boolean,
): Promise<{ completed: boolean } | null> {
  return prisma.$transaction(async (tx) => {
    const workout = await tx.planWorkout.findFirst({
      where: { id: workoutId, plan: { userId } },
      select: { id: true },
    });
    if (!workout) return null;

    const updated = await tx.planWorkoutExercise.updateMany({
      where: { planWorkoutId: workoutId, exerciseId },
      data: { isCompleted },
    });
    if (updated.count === 0) return null;

    const rows = await tx.planWorkoutExercise.findMany({
      where: { planWorkoutId: workoutId },
      select: { isCompleted: true },
    });
    const completed =
      rows.length > 0 && rows.every((row) => row.isCompleted);
    await tx.planWorkout.update({
      where: { id: workoutId },
      data: { completed },
    });
    return { completed };
  });
}