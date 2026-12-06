/**
 * Plan HTTP adapter. Reads the request, calls the service, writes the response.
 * No database access in this file.
 */
import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { sendSuccess } from "../../utils/respond";
import { parseBody } from "../auth/schemas";
import { planRequestSchema, regenerateRequestSchema } from "./schemas";
import {
  createPlan,
  getPlan,
  listPlans,
  regeneratePlan,
  removePlan,
} from "./service";

function currentUserId(req: Request): number {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }
  return req.user.id;
}

function planId(req: Request): number {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid id");
  }
  return id;
}

export async function listMyPlans(req: Request, res: Response): Promise<void> {
  sendSuccess(res, await listPlans(currentUserId(req)));
}

export async function createMyPlan(req: Request, res: Response): Promise<void> {
  const input = parseBody(planRequestSchema, req.body);
  const plan = await createPlan(currentUserId(req), input);
  sendSuccess(res, plan, 201);
}

export async function getMyPlan(req: Request, res: Response): Promise<void> {
  sendSuccess(res, await getPlan(currentUserId(req), planId(req)));
}

export async function regenerateMyPlan(
  req: Request,
  res: Response,
): Promise<void> {
  const input = parseBody(regenerateRequestSchema, req.body);
  const plan = await regeneratePlan(currentUserId(req), planId(req), input);
  sendSuccess(res, plan, 201);
}

export async function deleteMyPlan(req: Request, res: Response): Promise<void> {
  sendSuccess(res, await removePlan(currentUserId(req), planId(req)));
}
