/**
 * User persistence. This is the only user file that will talk to a database.
 * Load a UserRecord here, then return a User. Never pass passwordHash upward.
 * No Express types in this file.
 */
import type { User } from "@fitness-buddy/models";
import { AppError } from "../../utils/AppError";
import { logger } from "../../utils/logger";

export async function findCurrentUser(): Promise<User> {
  logger.error("user lookup not implemented");
  throw new AppError(501, "User lookup is not implemented");
}
