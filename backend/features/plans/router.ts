/**
 * Plan HTTP routes. Every route here requires a valid token.
 */
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createMyPlan,
  deleteMyPlan,
  getMyPlan,
  listMyPlans,
  regenerateMyPlan,
} from "./controller";

export const plansRouter = Router();

plansRouter.use(authenticate);
plansRouter.get("/", asyncHandler(listMyPlans));
plansRouter.post("/", asyncHandler(createMyPlan));
plansRouter.get("/:id", asyncHandler(getMyPlan));
plansRouter.post("/:id/regenerate", asyncHandler(regenerateMyPlan));
plansRouter.delete("/:id", asyncHandler(deleteMyPlan));
