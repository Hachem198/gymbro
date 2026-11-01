/**
 * Auth HTTP routes. Maps a path to a controller.
 * No business rules and no database access in this file.
 */
import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { login } from "./controller";

export const authRouter = Router();

authRouter.post("/login", asyncHandler(login));
