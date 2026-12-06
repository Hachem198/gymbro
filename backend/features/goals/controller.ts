/**
 * Goals HTTP adapter. Reads the request, calls the service, writes the response.
 */
import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { sendSuccess } from "../../utils/respond";
import { parseBody } from "../auth/schemas";
import {
  createGoalSchema,
  progressSchema,
  todayQuerySchema,
  updateGoalSchema,
} from "./schemas";
import {
  createGoal,
  editGoal,
  listGoals,
  removeGoal,
  updateProgress,
} from "./service";

function currentUserId(req: Request): number {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }
  return req.user.id;
}

function goalId(req: Request): number {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid id");
  }
  return id;
}

export async function listMyGoals(req: Request, res: Response): Promise<void> {
  const { today } = parseBody(todayQuerySchema, req.query);
  sendSuccess(res, await listGoals(currentUserId(req), today));
}

export async function createMyGoal(req: Request, res: Response): Promise<void> {
  const input = parseBody(createGoalSchema, req.body);
  const { today } = parseBody(todayQuerySchema, req.query);
  sendSuccess(res, await createGoal(currentUserId(req), input, today), 201);
}

export async function updateMyGoal(req: Request, res: Response): Promise<void> {
  const input = parseBody(updateGoalSchema, req.body);
  const { today } = parseBody(todayQuerySchema, req.query);
  sendSuccess(res, await editGoal(currentUserId(req), goalId(req), input, today));
}

export async function updateMyGoalProgress(
  req: Request,
  res: Response,
): Promise<void> {
  const { currentValue } = parseBody(progressSchema, req.body);
  const { today } = parseBody(todayQuerySchema, req.query);
  sendSuccess(
    res,
    await updateProgress(currentUserId(req), goalId(req), currentValue, today),
  );
}

export async function deleteMyGoal(req: Request, res: Response): Promise<void> {
  sendSuccess(res, await removeGoal(currentUserId(req), goalId(req)));
}
