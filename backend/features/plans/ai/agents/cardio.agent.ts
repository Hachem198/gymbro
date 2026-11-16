import { generateObject, tool } from "ai";
import { z } from "zod";
import { logger } from "../../../../utils/logger";
import { subAgentOutputSchema } from "../../schemas";
import { planModel } from "../model";
import { CARDIO_PROMPT } from "../prompts/cardio.prompt";
import type { PlanUserContext } from "./context";

export const makeCardioAgent = (userContext: PlanUserContext) =>
  tool({
    description:
      "Designs cardio / HIIT sessions. Call ONLY if the plan needs cardio.",
    inputSchema: z.object({
      sessionsCount: z.number().int().min(1).max(7),
      minutesPerSession: z.number().int().min(10).max(120),
    }),
    execute: async ({ sessionsCount, minutesPerSession }) => {
      logger.info(
        `cardioAgent sessions ${sessionsCount} minutes ${minutesPerSession}`,
      );
      const { object } = await generateObject({
        model: planModel,
        schema: subAgentOutputSchema,
        system: CARDIO_PROMPT,
        prompt: JSON.stringify({
          ...userContext,
          sessionsCount,
          minutesPerSession,
        }),
        maxOutputTokens: 1500,
      });
      logger.info(`cardioAgent returned ${object.sessions.length} sessions`);
      return object;
    },
  });
