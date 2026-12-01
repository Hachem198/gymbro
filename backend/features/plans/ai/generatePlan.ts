import type { Profile } from "@gymbro/models";
import { AppError } from "../../../utils/AppError";
import { logger } from "../../../utils/logger";
import type { PlanRequest, WeeklyPlan } from "../schemas";
import { runOrchestrator } from "./agents/orchestrator";

export async function generatePlan(
  profile: Profile,
  request: PlanRequest,
): Promise<WeeklyPlan> {
  logger.info(
    `plan generation attempt 1 goal ${request.goal} sessions ${request.sessionsPerWeek}`,
  );
  try {
    return await runOrchestrator(profile, request);
  } catch (error) {
    logger.error(
      `plan generation attempt 1 failed goal ${request.goal}`,
      error,
    );
  }

  logger.info(
    `plan generation attempt 2 goal ${request.goal} sessions ${request.sessionsPerWeek}`,
  );
  try {
    return await runOrchestrator(profile, request);
  } catch (error) {
    logger.error(
      `plan generation attempt 2 failed goal ${request.goal}`,
      error,
    );
    throw new AppError(502, "Plan generation failed");
  }
}
