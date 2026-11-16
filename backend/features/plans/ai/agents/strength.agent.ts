import { generateObject, tool } from "ai";
import { z } from "zod";
import { logger } from "../../../../utils/logger";
import { subAgentOutputSchema } from "../../schemas";
import { planModel } from "../model";
import { STRENGTH_PROMPT } from "../prompts/strength.prompt";
import type { PlanUserContext } from "./context";

export const makeStrengthAgent = (userContext: PlanUserContext) =>
  tool({
    description:
      "Designs strength sessions. Call ONLY if the plan needs strength.",
    inputSchema: z.object({
      sessionsCount: z.number().int().min(1).max(7),
      minutesPerSession: z.number().int().min(10).max(120),
    }),
    execute: async ({ sessionsCount, minutesPerSession }) => {
      logger.info(
        `strengthAgent sessions ${sessionsCount} minutes ${minutesPerSession}`,
      );
      const { object } = await generateObject({
        model: planModel,
        schema: subAgentOutputSchema,
        system: STRENGTH_PROMPT,
        prompt: JSON.stringify({
          ...userContext,
          sessionsCount,
          minutesPerSession,
        }),
        maxOutputTokens: 1500,
      });
      logger.info(`strengthAgent returned ${object.sessions.length} sessions`);
      return object;
    },
  });
