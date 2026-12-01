/**
 * Schedule HTTP adapter. Reads the request, calls the service, writes the response.
 * No database access in this file.
 */
import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { sendSuccess } from "../../utils/respond";
import { parseBody } from "../auth/schemas";
import {
  completeSchema,
  exerciseCompletionSchema,
  listQuerySchema,
  todayQuerySchema,
  weekQuerySchema,
  moveSchema,
  logSetsSchema,
} from "./schemas";
import {
  getWeekSummary,
  getWorkout,
  listWorkouts,
  markExerciseCompleted,
  markWorkoutCompleted,
  moveWorkout,
  logExerciseSets,
  getStreak,
  getStats,
} from "./service";

function currentUserId(req: Request): number {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }
  return req.user.id;
}

function workoutId(req: Request): number {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid id");
  }
  return id;
}

function exerciseId(req: Request): string {
  const id = req.params.exerciseId;
  if (typeof id !== "string" || id.length === 0) {
    throw new AppError(400, "Invalid exercise id");
  }
  return id;
}

export async function listMyWorkouts(req: Request, res: Response): Promise<void> {
  const query = parseBody(listQuerySchema, req.query);
  sendSuccess(res, await listWorkouts(currentUserId(req), query));
}

export async function getMyWorkout(req: Request, res: Response): Promise<void> {
  const { today } = parseBody(todayQuerySchema, req.query);
  sendSuccess(res, await getWorkout(currentUserId(req), workoutId(req), today));
}

export async function completeMyWorkout(req: Request, res: Response): Promise<void> {
  const { completed } = parseBody(completeSchema, req.body);
  const workout = await markWorkoutCompleted(
    currentUserId(req),
    workoutId(req),
    completed ?? true,
  );
  sendSuccess(res, workout);
}

export async function getMyWeekSummary(req: Request, res: Response): Promise<void> {
  const query = parseBody(weekQuerySchema, req.query);
  sendSuccess(res, await getWeekSummary(currentUserId(req), query));
}

export async function completeMyExercise(
  req: Request,
  res: Response,
): Promise<void> {
  const { isCompleted } = parseBody(exerciseCompletionSchema, req.body);
  const workout = await markExerciseCompleted(
    currentUserId(req),
    workoutId(req),
    exerciseId(req),
    isCompleted,
  );
  sendSuccess(res, workout);
}
export async function moveMyWorkout(req: Request, res: Response): Promise<void> {
  const { date, today } = parseBody(moveSchema, req.body);
  sendSuccess(res, await moveWorkout(currentUserId(req), workoutId(req), date, today));
}
export async function logMyExerciseSets(
  req: Request,
  res: Response,
): Promise<void> {
  const { sets } = parseBody(logSetsSchema, req.body);
  sendSuccess(
    res,
    await logExerciseSets(currentUserId(req), workoutId(req), exerciseId(req), sets),
  );
}
export async function getMyStreak(req: Request, res: Response): Promise<void> {
  const { today } = parseBody(todayQuerySchema, req.query);
  sendSuccess(res, await getStreak(currentUserId(req), { today }));
}
export async function getMyStats(req: Request, res: Response): Promise<void> {
  const { today } = parseBody(todayQuerySchema, req.query);
  sendSuccess(res, await getStats(currentUserId(req), { today }));
}