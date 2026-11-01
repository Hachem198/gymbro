/**
 * Persistence shape for a user. passwordHash never leaves this process
 * and must not be returned from a controller. The public contract is User
 * in @fitness-buddy/models.
 */
import type { User } from "@fitness-buddy/models";

export type UserRecord = User & {
  passwordHash: string;
};
