/**
 * Persistence shape for a user. passwordHash never leaves this process
 * and must not be returned from a controller. The public contract is User
 * in @gymbro/models.
 */
import type { User } from "@gymbro/models";

export type UserRecord = User & {
  passwordHash: string;
};
