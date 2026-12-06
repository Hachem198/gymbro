/**
 * Profile HTTP routes. Every route here requires a valid token.
 */
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../utils/asyncHandler";
import { getMyProfile, saveMyProfile, updateMyProfile } from "./controller";

export const profileRouter = Router();

profileRouter.use(authenticate);
profileRouter.get("/", asyncHandler(getMyProfile));
profileRouter.put("/", asyncHandler(saveMyProfile));
profileRouter.patch("/", asyncHandler(updateMyProfile));