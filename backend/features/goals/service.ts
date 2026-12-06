/**
 * Goals business rules. Calls the repository. Does not touch req or res.
 */
import type {
  CustomGoalItem,
  GoalStatus,
  ObjectiveMetric,
  ObjectiveRecurrence,
} from "@gymbro/models";
import { AppError } from "../../utils/AppError";
import { logger } from "../../utils/logger";
import {
  deleteGoalForUser,
  findGoalForUser,
  insertGoal,
  listGoalsByUser,
  setGoalProgress,
  updateGoal as saveGoal,
  type GoalWrite,
} from "./repository";
import type { CreateGoalInput } from "./schemas";
import { computeProgress, displayPeriod, type TrackedGoal } from "./tracker";

const METRIC_TITLE: Record<ObjectiveMetric, string> = {
  custom: "Objective",
  workouts: "Workouts",
  activeMinutes: "Active minutes",
  caloriesBurned: "Calories",
  steps: "Steps",
  distanceKm: "Distance",
  exercises: "Exercises",
  volumeKg: "Volume",
};

const METRIC_UNIT: Record<Exclude<ObjectiveMetric, "custom">, string> = {
  workouts: "workouts",
  activeMinutes: "min",
  caloriesBurned: "kcal",
  steps: "steps",
  distanceKm: "km",
  exercises: "exercises",
  volumeKg: "kg",
};

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function asMetric(value: string): ObjectiveMetric {
  if (
    value === "workouts" ||
    value === "activeMinutes" ||
    value === "caloriesBurned" ||
    value === "steps" ||
    value === "distanceKm" ||
    value === "exercises" ||
    value === "volumeKg"
  ) {
    return value;
  }
  return "custom";
}

function asRecurrence(value: string | null): ObjectiveRecurrence | null {
  if (value === "daily" || value === "weekly" || value === "monthly") return value;
  return null;
}

function normalize(input: CreateGoalInput, today: string): GoalWrite {
  const metric = input.metric;
  const title =
    metric === "custom"
      ? (input.title ?? "").trim()
      : input.title?.trim() || METRIC_TITLE[metric];
  const unit =
    metric === "custom"
      ? input.unit && input.unit.trim() !== ""
        ? input.unit.trim()
        : null
      : METRIC_UNIT[metric];
  if (input.recurrence) {
    return {
      title,
      unit,
      metric,
      recurrence: input.recurrence,
      targetValue: input.targetValue,
      startDate: input.startDate ?? today,
      endDate: null,
    };
  }
  return {
    title,
    unit,
    metric,
    recurrence: null,
    targetValue: input.targetValue,
    startDate: input.startDate,
    endDate: input.endDate,
  };
}

type GoalRow = TrackedGoal & {
  title: string;
  unit: string | null;
  targetValue: number;
  currentValue: number;
};

function toItem(
  record: GoalRow,
  today: string,
  computed: number | undefined,
): CustomGoalItem {
  const metric = asMetric(record.metric);
  const recurrence = asRecurrence(record.recurrence);
  const isAuto = metric !== "custom";
  const currentValue = isAuto ? (computed ?? 0) : record.currentValue;
  const startDate = isoDate(record.startDate);
  const endDate = record.endDate ? isoDate(record.endDate) : null;
  const period = displayPeriod(
    { ...record, metric, recurrence },
    today,
  );
  const successRate =
    record.targetValue > 0
      ? Math.min(100, Math.round((currentValue / record.targetValue) * 100))
      : 0;
  let status: GoalStatus = "active";
  if (currentValue >= record.targetValue) {
    status = "achieved";
  } else if (!recurrence && endDate !== null && endDate < today) {
    status = "expired";
  }
  return {
    id: String(record.id),
    title: record.title,
    unit: record.unit,
    metric,
    recurrence,
    targetValue: record.targetValue,
    currentValue,
    startDate,
    endDate,
    periodStart: period.start,
    periodEnd: period.end,
    isAuto,
    active: record.active,
    successRate,
    status,
  };
}

async function withProgress(
  userId: number,
  records: GoalRow[],
  today: string,
): Promise<CustomGoalItem[]> {
  let progress = new Map<number, number>();
  try {
    progress = await computeProgress(userId, records, today);
  } catch (error) {
    logger.error(
      `objective list for user ${userId} fell back to stored progress`,
      error,
    );
  }
  return records.map((record) => toItem(record, today, progress.get(record.id)));
}

export async function createGoal(
  userId: number,
  input: CreateGoalInput,
  today: string = todayUtc(),
): Promise<CustomGoalItem> {
  const record = await insertGoal(userId, normalize(input, today));
  logger.info(
    `objective ${record.id} created for user ${userId} metric ${record.metric}`,
  );
  const [item] = await withProgress(userId, [record], today);
  return item;
}

export async function listGoals(
  userId: number,
  today: string = todayUtc(),
): Promise<CustomGoalItem[]> {
  const records = await listGoalsByUser(userId);
  logger.info(`listed ${records.length} objectives for user ${userId}`);
  return withProgress(userId, records, today);
}

export async function editGoal(
  userId: number,
  id: number,
  input: CreateGoalInput,
  today: string = todayUtc(),
): Promise<CustomGoalItem> {
  const record = await saveGoal(userId, id, normalize(input, today));
  if (!record) {
    throw new AppError(404, "Goal not found");
  }
  logger.info(`objective ${id} updated for user ${userId} metric ${record.metric}`);
  const [item] = await withProgress(userId, [record], today);
  return item;
}

export async function updateProgress(
  userId: number,
  id: number,
  currentValue: number,
  today: string = todayUtc(),
): Promise<CustomGoalItem> {
  const existing = await findGoalForUser(userId, id);
  if (!existing) {
    throw new AppError(404, "Goal not found");
  }
  if (existing.metric !== "custom") {
    throw new AppError(400, "This objective is tracked automatically");
  }
  const record = await setGoalProgress(userId, id, currentValue);
  if (!record) {
    throw new AppError(404, "Goal not found");
  }
  logger.info(`objective ${id} progress set to ${currentValue} for user ${userId}`);
  return toItem(record, today, undefined);
}

export async function removeGoal(
  userId: number,
  id: number,
): Promise<{ deleted: true }> {
  const ok = await deleteGoalForUser(userId, id);
  if (!ok) {
    throw new AppError(404, "Goal not found");
  }
  logger.info(`objective ${id} deleted for user ${userId}`);
  return { deleted: true };
}
