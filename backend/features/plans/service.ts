/**
 * Plan business rules. Calls repositories. Does not touch req or res.
 */
import type { Environment, Goal, Level, Profile } from "@gymbro/models";
import type { Prisma } from "../../generated/prisma/client";
import { AppError } from "../../utils/AppError";
import { logger } from "../../utils/logger";
import { findProfileByUserId } from "../profile/repository";
import { generatePlan } from "./ai/generatePlan";
import { expandToDates } from "./expandToDates";
import {
  deletePlanForUser,
  findPlanForUser,
  insertPlan,
  listPlansByUser,
  replacePlan,
} from "./repository";
import type { PlanRequest, PlanSpec, RegenerateRequest } from "./schemas";

export type PlanSummary = {
  id: number;
  name: string;
  goal: string;
  level: string;
  durationInWeeks: number;
  startDate: string;
  sessionsPerWeek: number;
  environments: string[];
  bodyParts: string[];
  equipment: string[];
  notes: string | null;
  status: string;
  previousPlanId: number | null;
  endDate: string | null;
};

export type PlanDetail = PlanSummary & {
  exercises: { id: string; name: string; bodyPart: string | null }[];
  workouts: {
    id: number;
    date: string;
    type: string;
    name: string;
    durationMin: number;
    completed: boolean;
    exercises: {
      exerciseId: string;
      position: number;
      sets: number | null;
      reps: number[] | null;
      notes: string | null;
      isCompleted: boolean;
    }[];
  }[];
};

type WorkoutRow = {
  id: number;
  date: Date;
  type: string;
  name: string;
  durationMin: number;
  completed: boolean;
  exercises: {
    exerciseId: string;
    position: number;
    sets: number | null;
    reps: number[];
    notes: string | null;
    isCompleted: boolean;
    exercise: { id: string; name: string; bodyPart: string | null };
  }[];
};

type PlanRow = {
  id: number;
  name: string;
  goal: string;
  level: string;
  durationInWeeks: number;
  startDate: Date;
  sessionsPerWeek: number;
  environments: string[];
  bodyParts: string[];
  equipment: string[];
  notes: string | null;
  status: string;
  previousPlanId: number | null;
};

function formatDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function toSummary(plan: PlanRow, endDate: Date | null): PlanSummary {
  return {
    id: plan.id,
    name: plan.name,
    goal: plan.goal,
    level: plan.level,
    durationInWeeks: plan.durationInWeeks,
    startDate: formatDate(plan.startDate),
    sessionsPerWeek: plan.sessionsPerWeek,
    environments: plan.environments,
    bodyParts: plan.bodyParts,
    equipment: plan.equipment,
    notes: plan.notes,
    status: plan.status,
    previousPlanId: plan.previousPlanId,
    endDate: endDate ? formatDate(endDate) : null,
  };
}

function toSnapshot(profile: Profile): Prisma.InputJsonValue {
  return { ...profile };
}

function toDetail(plan: PlanRow, workouts: WorkoutRow[]): PlanDetail {
  const ordered = [...workouts].sort((left, right) => {
    const byDate = left.date.getTime() - right.date.getTime();
    return byDate !== 0 ? byDate : left.id - right.id;
  });
  const exercises: { id: string; name: string; bodyPart: string | null }[] = [];
  const seen = new Set<string>();

  return {
    ...toSummary(plan, ordered.at(-1)?.date ?? null),
    exercises,
    workouts: ordered.map((workout) => ({
      id: workout.id,
      date: formatDate(workout.date),
      type: workout.type,
      name: workout.name,
      durationMin: workout.durationMin,
      completed: workout.completed,
      exercises: workout.exercises.map((item) => {
        if (!seen.has(item.exercise.id)) {
          seen.add(item.exercise.id);
          exercises.push({
            id: item.exercise.id,
            name: item.exercise.name,
            bodyPart: item.exercise.bodyPart,
          });
        }
        return {
          exerciseId: item.exerciseId,
          position: item.position,
          sets: item.sets,
          reps: item.sets === null ? null : item.reps,
          notes: item.notes,
          isCompleted: item.isCompleted,
        };
      }),
    })),
  };
}

export async function createPlan(
  userId: number,
  input: PlanRequest,
): Promise<PlanDetail> {
  logger.info(
    `creating plan user ${userId} goal ${input.goal} sessions ${input.sessionsPerWeek} weeks ${input.durationInWeeks}`,
  );

  const profile = await findProfileByUserId(userId);
  if (!profile) {
    logger.error(`plan create failed, profile missing user ${userId}`);
    throw new AppError(404, "Profile not found");
  }
  logger.info(`loaded profile for user ${userId}`);

  const weekly = await generatePlan(profile, input);
  const workouts = expandToDates(weekly, input.startDate, input.durationInWeeks);
  logger.info(
    `expanded plan user ${userId} goal ${input.goal} workouts ${workouts.length}`,
  );

  try {
    const created = await insertPlan({
      userId,
      request: input,
      weekly,
      workouts,
      profileSnapshot: toSnapshot(profile),
    });
    const detail = toDetail(created.plan, created.workouts);
    logger.info(
      `created plan user ${userId} goal ${input.goal} workouts ${detail.workouts.length}`,
    );
    return detail;
  } catch (error) {
    logger.error(
      `plan transaction failed user ${userId} goal ${input.goal}`,
      error,
    );
    throw error;
  }
}

export async function listPlans(userId: number): Promise<PlanSummary[]> {
  logger.info(`listing plans for user ${userId}`);
  const plans = await listPlansByUser(userId);
  logger.info(`listed ${plans.length} plans for user ${userId}`);
  return plans.map((plan) => toSummary(plan, plan.workouts[0]?.date ?? null));
}

export async function getPlan(userId: number, id: number): Promise<PlanDetail> {
  logger.info(`loading plan ${id} for user ${userId}`);
  const plan = await findPlanForUser(userId, id);
  if (!plan) {
    logger.error(`plan ${id} not found for user ${userId}`);
    throw new AppError(404, "Plan not found");
  }
  return toDetail(plan, plan.workouts);
}

export async function removePlan(
  userId: number,
  id: number,
): Promise<{ id: number }> {
  logger.info(`deleting plan ${id} for user ${userId}`);
  const deleted = await deletePlanForUser(userId, id);
  if (!deleted) {
    logger.error(`plan ${id} not found for user ${userId}`);
    throw new AppError(404, "Plan not found");
  }
  logger.info(`deleted plan ${id} for user ${userId}`);
  return { id };
}

export async function regeneratePlan(
  userId: number,
  id: number,
  input: RegenerateRequest,
): Promise<PlanDetail> {
  logger.info(
    `regenerating plan ${id} user ${userId} weeks ${input.durationInWeeks} start ${input.startDate}`,
  );

  const old = await findPlanForUser(userId, id);
  if (!old) {
    logger.error(`plan regenerate failed, plan ${id} not found user ${userId}`);
    throw new AppError(404, "Plan not found");
  }
  if (old.status !== "active") {
    logger.error(`plan regenerate failed, plan ${id} is ${old.status}`);
    throw new AppError(409, "Plan already replaced");
  }

  const profile = await findProfileByUserId(userId);
  if (!profile) {
    logger.error(`plan regenerate failed, profile missing user ${userId}`);
    throw new AppError(404, "Profile not found");
  }
  logger.info(`loaded profile for user ${userId}`);

  const request: PlanSpec = {
    goal: input.goal ?? (old.goal as Goal),
    level: input.level ?? (old.level as Level),
    environments: old.environments as Environment[],
    bodyParts: old.bodyParts,
    equipment: old.equipment,
    sessionsPerWeek: old.sessionsPerWeek,
    durationInWeeks: input.durationInWeeks,
    notes: old.notes ?? undefined,
    startDate: input.startDate,
  };

  const weekly = await generatePlan(profile, request);
  const workouts = expandToDates(weekly, input.startDate, input.durationInWeeks);
  logger.info(
    `expanded regenerated plan ${id} user ${userId} goal ${request.goal} workouts ${workouts.length}`,
  );

  try {
    const result = await replacePlan({
      userId,
      oldPlanId: id,
      today: input.startDate,
      next: {
        userId,
        request,
        weekly,
        workouts,
        previousPlanId: id,
        profileSnapshot: toSnapshot(profile),
      },
    });
    if (!result) {
      logger.error(`plan regenerate failed, plan ${id} replaced concurrently`);
      throw new AppError(409, "Plan already replaced");
    }
    logger.info(`trimmed ${result.trimmed} future workouts plan ${id}`);
    const detail = toDetail(result.plan, result.workouts);
    logger.info(
      `regenerated plan ${id} -> ${detail.id} user ${userId} workouts ${detail.workouts.length}`,
    );
    return detail;
  } catch (error) {
    if (error instanceof AppError) throw error;
    logger.error(`plan regenerate transaction failed plan ${id} user ${userId}`, error);
    throw error;
  }
}
