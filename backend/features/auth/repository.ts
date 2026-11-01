/**
 * Auth persistence. This is the only auth file that will talk to a database.
 * No Express types in this file.
 */
import type { User } from "@fitness-buddy/models";
import { AppError } from "../../utils/AppError";
import { logger } from "../../utils/logger";

export async function findUserByEmail(_email: string): Promise<User> {
  logger.error("auth login not implemented");
  throw new AppError(501, "Auth login is not implemented");
}
