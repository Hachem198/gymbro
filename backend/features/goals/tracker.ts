/**
 * Automatic objective progress from completed plan workouts.
 * Date windows match the schedule week (Monday start).
 */
import { creditWorkout, type UserAnthropometrics } from "@gymbro/models";
import { logger } from "../../utils/logger";
import {
  findProfileAnthropometrics,
  findWorkoutsWithExercisesInRange,
} from "./repository";

export type TrackedGoal = {
  id: number;
  recurrence: string | null;
  startDate: Date;
  endDate: Date | null;
  metric: string;
  active: boolean;
};

type Window = { start: string; end: string };

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function currentPeriod(
  recurrence: "daily" | "weekly" | "monthly",
  today: string,
): Window {
  if (recurrence === "daily") return { start: today, end: today };
  const anchor = new Date(`${today}T00:00:00Z`);
  if (recurrence === "weekly") {
    const offset = (anchor.getUTCDay() + 6) % 7;
    const start = new Date(anchor.getTime() - offset * 86_400_000);
    const end = new Date(start.getTime() + 6 * 86_400_000);
    return { start: isoDate(start), end: isoDate(end) };
  }
  const start = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth(), 1));
  const end = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, 0));
  return { start: isoDate(start), end: isoDate(end) };
}

function isRecurrence(
  value: string | null,
): value is "daily" | "weekly" | "monthly" {
  return value === "daily" || value === "weekly" || value === "monthly";
}

function later(a: string, b: string): string {
  return a > b ? a : b;
}

function earlier(a: string, b: string): string {
  return a < b ? a : b;
}

export function windowFor(goal: TrackedGoal, today: string): Window {
  const goalStart = isoDate(goal.startDate);
  if (isRecurrence(goal.recurrence)) {
    const period = currentPeriod(goal.recurrence, today);
    const start = later(period.start, goalStart);
    const end = earlier(period.end, today);
    if (start > end) return { start: goalStart, end: goalStart };
    return { start, end };
  }
  const goalEnd = goal.endDate ? isoDate(goal.endDate) : goalStart;
  if (today < goalStart) return { start: goalStart, end: goalStart };
  return { start: goalStart, end: earlier(goalEnd, today) };
}

export function displayPeriod(goal: TrackedGoal, today: string): Window {
  const goalStart = isoDate(goal.startDate);
  if (isRecurrence(goal.recurrence)) {
    const period = currentPeriod(goal.recurrence, today);
    return { start: later(period.start, goalStart), end: period.end };
  }
  const goalEnd = goal.endDate ? isoDate(goal.endDate) : goalStart;
  return { start: goalStart, end: goalEnd };
}

type WorkoutRow = Awaited<
  ReturnType<typeof findWorkoutsWithExercisesInRange>
>[number];

function inWindow(date: string, window: Window): boolean {
  return date >= window.start && date <= window.end;
}

function roundMetric(metric: string, value: number): number {
  if (metric === "distanceKm") return Math.round(value * 100) / 100;
  if (metric === "volumeKg") return Math.round(value * 10) / 10;
  return Math.round(value);
}

function metricValue(
  metric: string,
  workouts: WorkoutRow[],
  window: Window,
  anthropo: UserAnthropometrics | undefined,
): number {
  let total = 0;
  for (const workout of workouts) {
    const date = isoDate(workout.date);
    if (!inWindow(date, window)) continue;
    if (metric === "workouts") {
      if (workout.completed) total += 1;
      continue;
    }
    if (metric === "volumeKg") {
      for (const exercise of workout.exercises) {
        exercise.performedReps.forEach((reps, index) => {
          total += reps * (exercise.performedWeights[index] ?? 0);
        });
      }
      continue;
    }
    const credit = creditWorkout(
      {
        type: workout.type,
        durationMin: workout.durationMin,
        completed: workout.completed,
        exercises: workout.exercises.map((exercise) => ({
          exerciseId: exercise.exerciseId,
          isCompleted: exercise.isCompleted,
        })),
      },
      anthropo,
    );
    if (metric === "activeMinutes") total += credit.durationMin;
    else if (metric === "caloriesBurned") total += credit.caloriesBurned;
    else if (metric === "steps") total += credit.steps;
    else if (metric === "distanceKm") total += credit.distanceKm;
    else if (metric === "exercises") total += credit.exercises;
  }
  return roundMetric(metric, total);
}

export async function computeProgress(
  userId: number,
  goals: TrackedGoal[],
  today: string,
): Promise<Map<number, number>> {
  const progress = new Map<number, number>();
  const auto = goals.filter((goal) => goal.metric !== "custom" && goal.active);
  if (auto.length === 0) return progress;

  try {
    const windows = new Map<number, Window>();
    let from = "9999-12-31";
    let to = "0000-01-01";
    for (const goal of auto) {
      const window = windowFor(goal, today);
      windows.set(goal.id, window);
      if (window.start < from) from = window.start;
      if (window.end > to) to = window.end;
    }

    logger.info(
      `computing objective progress for user ${userId} from ${from} to ${to} (${auto.length} objectives)`,
    );
    const [workouts, anthropo] = await Promise.all([
      findWorkoutsWithExercisesInRange(userId, from, to),
      findProfileAnthropometrics(userId),
    ]);
    logger.info(
      `scanned ${workouts.length} workouts for objective progress of user ${userId}`,
    );

    for (const goal of auto) {
      const window = windows.get(goal.id);
      if (!window) continue;
      const value = metricValue(goal.metric, workouts, window, anthropo);
      progress.set(goal.id, value);
      logger.info(
        `objective ${goal.id} ${goal.metric} ${window.start}..${window.end} = ${value}`,
      );
    }
    return progress;
  } catch (error) {
    logger.error(
      `failed to compute objective progress for user ${userId}`,
      error,
    );
    throw error;
  }
}
