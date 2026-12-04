/**
 * Plan persistence. This is the only plans file that talks to the database.
 * No Express types in this file.
 */
import { prisma } from "../../db/client";
import { logger } from "../../utils/logger";
import type { DatedSession } from "./expandToDates";
import type { PlanRequest, WeeklyPlan } from "./schemas";
import { toExerciseId } from "./slug";

function utcMidnight(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00.000Z`);
}

const workoutInclude = {
  exercises: {
    orderBy: { position: "asc" as const },
    include: {
      exercise: { select: { id: true, name: true, bodyPart: true } },
    },
  },
};

export async function insertPlan(input: {
  userId: number;
  request: PlanRequest;
  weekly: WeeklyPlan;
  workouts: DatedSession[];
}) {
  const names = new Map<string, { name: string; bodyPart: string }>();
  for (const session of input.weekly.sessions) {
    for (const exercise of session.exercises) {
      const id = toExerciseId(exercise.name);
      if (!id) {
        throw new Error(`exercise name cannot be slugged: ${exercise.name}`);
      }
      const existing = names.get(id);
      if (!existing) {
        names.set(id, { name: exercise.name, bodyPart: exercise.bodyPart });
      } else if (existing.bodyPart !== exercise.bodyPart) {
        logger.info(
          `exercise ${id} keeps body part ${existing.bodyPart}, ignored ${exercise.bodyPart}`,
        );
      }
    }
  }
  logger.info(
    `upserting ${names.size} exercises for user ${input.userId}: ${[...names.entries()]
      .map(([id, exercise]) => `${id}=${exercise.bodyPart}`)
      .join(", ")}`,
  );

  return prisma.$transaction(async (tx) => {
    const plan = await tx.plan.create({
      data: {
        userId: input.userId,
        name: input.weekly.name,
        goal: input.request.goal,
        level: input.request.level,
        durationInWeeks: input.request.durationInWeeks,
        startDate: utcMidnight(input.request.startDate),
        sessionsPerWeek: input.request.sessionsPerWeek,
        environments: input.request.environments,
        bodyParts: input.request.bodyParts,
        equipment: input.request.equipment,
        notes: input.request.notes ?? null,
      },
    });

    for (const [id, exercise] of names) {
      await tx.exercise.upsert({
        where: { id },
        create: {
          id,
          name: exercise.name,
          gifUrl: null,
          bodyPart: exercise.bodyPart,
          equipment: null,
        },
        update: { bodyPart: exercise.bodyPart },
      });
    }

    const workouts = [];
    for (const workout of input.workouts) {
      const created = await tx.planWorkout.create({
        data: {
          planId: plan.id,
          date: utcMidnight(workout.date),
          type: workout.type,
          name: workout.name,
          durationMin: workout.durationMin,
          completed: false,
          exercises: {
            create: workout.exercises.map((exercise, index) => ({
              exerciseId: toExerciseId(exercise.name),
              position: index,
              sets: exercise.sets,
              reps: exercise.reps ?? [],
              notes: exercise.notes,
              isCompleted: false,
            })),
          },
        },
        include: workoutInclude,
      });
      workouts.push(created);
    }

    return { plan, workouts };
  });
}

export async function listPlansByUser(userId: number) {
  return prisma.plan.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}

export async function findPlanForUser(userId: number, id: number) {
  return prisma.plan.findFirst({
    where: { id, userId },
    include: {
      workouts: {
        orderBy: [{ date: "asc" }, { id: "asc" }],
        include: workoutInclude,
      },
    },
  });
}

export async function deletePlanForUser(
  userId: number,
  id: number,
): Promise<boolean> {
  const result = await prisma.plan.deleteMany({ where: { id, userId } });
  return result.count > 0;
}
