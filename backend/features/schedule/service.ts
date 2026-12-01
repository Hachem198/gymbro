/**
 * Schedule business rules. Calls the repository. Does not touch req or res.
 */
import type {
  ScheduledWorkout,
  ScheduledWorkoutDetail,
  WorkoutStatus,
  WeekSummary,
  Streak,
  Stats,
} from "@gymbro/models";
import { AppError } from "../../utils/AppError";
import { logger } from "../../utils/logger";
import {
  findWorkoutsInRange,
  findWorkoutWithExercises,
  setExerciseCompleted,
  setWorkoutCompleted,
  setWorkoutDate,
  setExerciseLog,
  findPerformedSets,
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
      performedReps: item.performedReps,
      performedWeights: item.performedWeights,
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

function weekBounds(day: string): { from: string; to: string } {
  const d = new Date(`${day}T00:00:00Z`);
  const offset = (d.getUTCDay() + 6) % 7; // lundi = 0
  const start = new Date(d.getTime() - offset * 86_400_000);
  const end = new Date(start.getTime() + 6 * 86_400_000);
  return {
    from: start.toISOString().slice(0, 10),
    to: end.toISOString().slice(0, 10),
  };
}

export async function getWeekSummary(
  userId: number,
  query: { date?: string; today?: string },
): Promise<WeekSummary> {
  const today = query.today ?? todayUtc();
  const { from, to } = weekBounds(query.date ?? today);
  const workouts = await listWorkouts(userId, { from, to, today });

  const planned = workouts.length;
  const done = workouts.filter((w) => w.status === "done").length;
  const missed = workouts.filter((w) => w.status === "missed").length;
  const upcoming = workouts.filter((w) => w.status === "upcoming").length;
  const percent = planned === 0 ? 0 : Math.round((done / planned) * 100);

  return { from, to, planned, done, missed, upcoming, percent };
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
export async function moveWorkout(
  userId: number,
  id: number,
  date: string,
  today: string = todayUtc(),
): Promise<ScheduledWorkoutDetail> {
  if (date < today) {
    throw new AppError(400, "Cannot move a workout to a past date");
  }
  const moved = await setWorkoutDate(userId, id, date);
  if (!moved) {
    throw new AppError(404, "Workout not found");
  }
  return getWorkout(userId, id, today);
}
export async function logExerciseSets(
  userId: number,
  workoutId: number,
  exerciseId: string,
  sets: { reps: number; weightKg: number }[],
): Promise<ScheduledWorkoutDetail> {
  const ok = await setExerciseLog(userId, workoutId, exerciseId, sets);
  if (!ok) {
    throw new AppError(404, "Workout not found");
  }
  return getWorkout(userId, workoutId);
}
export async function getStreak(
  userId: number,
  query: { today?: string },
): Promise<Streak> {
  const today = query.today ?? todayUtc();
  const all = await listWorkouts(userId, {
    from: "2000-01-01",
    to: "2100-01-01",
    today,
  });

  let current = 0;
  let best = 0;
  for (const workout of all) {
    if (workout.status === "upcoming") continue;
    if (workout.status === "done") {
      current += 1;
      best = Math.max(best, current);
    } else {
      current = 0;
    }
  }
  return { current, best };
}
export async function getStats(
  userId: number,
  query: { today?: string },
): Promise<Stats> {
  const today = query.today ?? todayUtc();
  const all = await listWorkouts(userId, {
    from: "2000-01-01",
    to: "2100-01-01",
    today,
  });

  const completed = all.filter((w) => w.status === "done").length;
  const missed = all.filter((w) => w.status === "missed").length;
  const upcoming = all.filter((w) => w.status === "upcoming").length;
  const finished = completed + missed;
  const completionRate =
    finished === 0 ? 0 : Math.round((completed / finished) * 100);
  const totalMinutes = all
    .filter((w) => w.status === "done")
    .reduce((sum, w) => sum + w.durationMin, 0);

  const performed = await findPerformedSets(userId);
  let volume = 0;
  for (const row of performed) {
    row.performedReps.forEach((reps, index) => {
      volume += reps * (row.performedWeights[index] ?? 0);
    });
  }
  const totalVolumeKg = Math.round(volume * 10) / 10;

  return {
    completed,
    missed,
    upcoming,
    completionRate,
    totalMinutes,
    totalVolumeKg,
  };
}