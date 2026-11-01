/**
 * Auth business rules. Calls the repository. Does not touch req or res.
 */
import type { User } from "@gymbro/models";
import { findUserByEmail } from "./repository";

export async function login(input: {
  email: string;
  password: string;
}): Promise<User> {
  return findUserByEmail(input.email);
}
