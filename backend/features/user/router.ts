/**
 * User HTTP routes. Maps a path to a controller.
 * No business rules and no database access in this file.
 */
import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { getMe } from "./controller";

export const userRouter = Router();

userRouter.get("/me", asyncHandler(getMe));
