/**
 * Goals business rules. Calls the repository. Does not touch req or res.
 */
import type { CustomGoalItem, GoalStatus } from "@gymbro/models";
import { AppError } from "../../utils/AppError";
import {
  deleteGoalForUser,
  insertGoal,
  listGoalsByUser,
  setGoalProgress,
} from "./repository";
import type { CreateGoalInput } from "./schemas";

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

function toItem(
  record: {
    id: number;
    title: string;
    unit: string | null;
    targetValue: number;
    currentValue: number;
    startDate: Date;
    endDate: Date;
  },
  today: string,
): CustomGoalItem {
  const startDate = record.startDate.toISOString().slice(0, 10);
  const endDate = record.endDate.toISOString().slice(0, 10);
  const successRate = Math.min(
    100,
    Math.round((record.currentValue / record.targetValue) * 100),
  );
  let status: GoalStatus = "active";
  if (record.currentValue >= record.targetValue) {
    status = "achieved";
  } else if (endDate < today) {
    status = "expired";
  }
  return {
    id: String(record.id),
    title: record.title,
    unit: record.unit,
    targetValue: record.targetValue,
    currentValue: record.currentValue,
    startDate,
    endDate,
    successRate,
    status,
  };
}

export async function createGoal(
  userId: number,
  input: CreateGoalInput,
): Promise<CustomGoalItem> {
  return toItem(await insertGoal(userId, input), todayUtc());
}

export async function listGoals(userId: number): Promise<CustomGoalItem[]> {
  const records = await listGoalsByUser(userId);
  const today = todayUtc();
  return records.map((record) => toItem(record, today));
}

export async function updateProgress(
  userId: number,
  id: number,
  currentValue: number,
): Promise<CustomGoalItem> {
  const record = await setGoalProgress(userId, id, currentValue);
  if (!record) {
    throw new AppError(404, "Goal not found");
  }
  return toItem(record, todayUtc());
}

export async function removeGoal(
  userId: number,
  id: number,
): Promise<{ deleted: true }> {
  const ok = await deleteGoalForUser(userId, id);
  if (!ok) {
    throw new AppError(404, "Goal not found");
  }
  return { deleted: true };
}