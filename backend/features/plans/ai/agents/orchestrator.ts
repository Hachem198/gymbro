import type { Profile } from "@gymbro/models";
import { generateText, Output, stepCountIs } from "ai";
import { logger } from "../../../../utils/logger";
import { weeklyPlanSchema, type PlanRequest, type WeeklyPlan } from "../../schemas";
import { planModel } from "../model";
import { ORCHESTRATOR_PROMPT } from "../prompts/orchestrator.prompt";
import { makeCardioAgent } from "./cardio.agent";
import type { PlanUserContext } from "./context";
import { makeStrengthAgent } from "./strength.agent";

export async function runOrchestrator(
  profile: Profile,
  request: PlanRequest,
): Promise<WeeklyPlan> {
  const userContext: PlanUserContext = {
    profile: {
      gender: profile.gender,
      heightCm: profile.heightCm,
      weightKg: profile.weightKg,
      yearOfBirth: profile.yearOfBirth,
      age: new Date().getFullYear() - profile.yearOfBirth,
    },
    goal: request.goal,
    level: request.level,
    environments: request.environments,
    bodyParts: request.bodyParts,
    equipment: request.equipment,
    notes: request.notes,
  };

  const { output, steps } = await generateText({
    model: planModel,
    system: ORCHESTRATOR_PROMPT,
    prompt: JSON.stringify({
      ...userContext,
      sessionsPerWeek: request.sessionsPerWeek,
    }),
    tools: {
      cardioAgent: makeCardioAgent(userContext),
      strengthAgent: makeStrengthAgent(userContext),
    },
    stopWhen: stepCountIs(4),
    output: Output.object({ schema: weeklyPlanSchema }),
    maxOutputTokens: 3000,
  });

  const names = steps.flatMap((step) =>
    step.toolCalls.map((call) => call.toolName),
  );
  logger.info(`tools called: ${names.join(", ") || "none"}`);

  if (output.sessions.length !== request.sessionsPerWeek) {
    throw new Error(
      `session count ${output.sessions.length} does not match sessionsPerWeek ${request.sessionsPerWeek}`,
    );
  }

  return output;
}
