/**
 * Schedule business rules. Calls the repository. Does not touch req or res.
 */
import type {
  ScheduledWorkout,
  ScheduledWorkoutDetail,
  WorkoutStatus,
} from "@gymbro/models";
import { AppError } from "../../utils/AppError";
import { logger } from "../../utils/logger";
import {
  findWorkoutsInRange,
  findWorkoutWithExercises,
  setExerciseCompleted,
  setWorkoutCompleted,
} from "./repository";

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

function computeStatus(
  date: string,
  completed: boolean,
  today: string,
): WorkoutStatus {
  if (completed) return "done";
  return date < today ? "missed" : "upcoming";
}

function toSummary(
  row: {
    id: number;
    planId: number;
    date: Date;
    type: string;
    name: string;
    durationMin: number;
    completed: boolean;
  },
  today: string,
): ScheduledWorkout {
  const date = row.date.toISOString().slice(0, 10);
  return {
    id: String(row.id),
    planId: String(row.planId),
    date,
    type: row.type,
    name: row.name,
    durationMin: row.durationMin,
    completed: row.completed,
    status: computeStatus(date, row.completed, today),
  };
}

export async function listWorkouts(
  userId: number,
  query: { from: string; to: string; today?: string },
): Promise<ScheduledWorkout[]> {
  const today = query.today ?? todayUtc();
  const rows = await findWorkoutsInRange(userId, query.from, query.to);
  return rows.map((row) => toSummary(row, today));
}

export async function getWorkout(
  userId: number,
  id: number,
  today: string = todayUtc(),
): Promise<ScheduledWorkoutDetail> {
  const row = await findWorkoutWithExercises(userId, id);
  if (!row) {
    throw new AppError(404, "Workout not found");
  }
  return {
    ...toSummary(row, today),
    exercises: row.exercises.map((item) => ({
      exerciseId: item.exerciseId,
      name: item.exercise.name,
      gifUrl: item.exercise.gifUrl ?? "",
      bodyPart: item.exercise.bodyPart ?? "",
      equipment: item.exercise.equipment ?? "",
      targetMuscles: item.exercise.targetMuscles,
      instructions: item.exercise.instructions,
      position: item.position,
      sets: item.sets,
      reps: item.reps,
      isCompleted: item.isCompleted,
    })),
  };
}

export async function markWorkoutCompleted(
  userId: number,
  id: number,
  completed: boolean,
): Promise<ScheduledWorkoutDetail> {
  const updated = await setWorkoutCompleted(userId, id, completed);
  if (!updated) {
    throw new AppError(404, "Workout not found");
  }
  return getWorkout(userId, id);
}

export async function markExerciseCompleted(
  userId: number,
  workoutId: number,
  exerciseId: string,
  isCompleted: boolean,
): Promise<ScheduledWorkoutDetail> {
  logger.info(
    `updating exercise ${exerciseId} on workout ${workoutId} for user ${userId} isCompleted ${isCompleted}`,
  );
  try {
    const updated = await setExerciseCompleted(
      userId,
      workoutId,
      exerciseId,
      isCompleted,
    );
    if (!updated) {
      logger.error(
        `workout ${workoutId} exercise ${exerciseId} not found for user ${userId}`,
      );
      throw new AppError(404, "Workout not found");
    }
    logger.info(
      `workout ${workoutId} exercise ${exerciseId} completed flag ${updated.completed}`,
    );
    return getWorkout(userId, workoutId);
  } catch (error) {
    if (error instanceof AppError) throw error;
    logger.error(
      `failed to update exercise ${exerciseId} on workout ${workoutId} for user ${userId}`,
      error,
    );
    throw error;
  }
}