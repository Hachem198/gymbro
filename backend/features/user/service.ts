/**
 * User business rules. Calls the repository. Does not touch req or res.
 */
import type { User } from "@fitness-buddy/models";
import { findCurrentUser } from "./repository";

export async function getCurrentUser(): Promise<User> {
  return findCurrentUser();
}
