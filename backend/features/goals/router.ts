/**
 * Goals HTTP routes. Every route here requires a valid token.
 */
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createMyGoal,
  deleteMyGoal,
  listMyGoals,
  updateMyGoal,
  updateMyGoalProgress,
} from "./controller";

export const goalsRouter = Router();

goalsRouter.use(authenticate);
goalsRouter.get("/", asyncHandler(listMyGoals));
goalsRouter.post("/", asyncHandler(createMyGoal));
goalsRouter.put("/:id", asyncHandler(updateMyGoal));
goalsRouter.patch("/:id/progress", asyncHandler(updateMyGoalProgress));
goalsRouter.delete("/:id", asyncHandler(deleteMyGoal));
