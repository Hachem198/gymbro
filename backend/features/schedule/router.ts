/**
 * Schedule HTTP routes. Every route here requires a valid token.
 */
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  completeMyExercise,
  completeMyWorkout,
  getMyStreak,
  getMyWeekSummary,
  getMyWorkout,
  listMyWorkouts,
  logMyExerciseSets,
  moveMyWorkout,
  getMyStats,
} from "./controller";

export const scheduleRouter = Router();

scheduleRouter.use(authenticate);

scheduleRouter.get("/", asyncHandler(listMyWorkouts));
scheduleRouter.get("/week-summary", asyncHandler(getMyWeekSummary));
scheduleRouter.get("/streak", asyncHandler(getMyStreak));
scheduleRouter.get("/stats", asyncHandler(getMyStats));
scheduleRouter.get("/:id", asyncHandler(getMyWorkout));
scheduleRouter.patch("/:id/complete", asyncHandler(completeMyWorkout));
scheduleRouter.patch("/:id/date", asyncHandler(moveMyWorkout));
scheduleRouter.patch(
  "/:id/exercises/:exerciseId",
  asyncHandler(completeMyExercise),
);
scheduleRouter.put(
  "/:id/exercises/:exerciseId/log",
  asyncHandler(logMyExerciseSets),
);