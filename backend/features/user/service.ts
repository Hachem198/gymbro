/**
 * User business rules. Calls the repository. Does not touch req or res.
 */
import type { User } from "@gymbro/models";
import { findCurrentUser } from "./repository";

export async function getCurrentUser(): Promise<User> {
  return findCurrentUser();
}
