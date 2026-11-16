/**
 * Auth business rules. Calls the repository. Does not touch req or res.
 */
import type { User } from "@gymbro/models";
import bcrypt from "bcryptjs";
import { AppError } from "../../utils/AppError";
import {
  createUserRecord,
  findUserRecordByEmail,
  toUser,
} from "./repository";
import { signAccessToken } from "./token";

export type AuthResult = {
  accessToken: string;
  user: User;
};

const SALT_ROUNDS = 10;

export async function register(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResult> {
  const existing = await findUserRecordByEmail(input.email);
  if (existing) {
    throw new AppError(409, "Email already in use");
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const record = await createUserRecord({
    name: input.name,
    email: input.email,
    passwordHash,
  });

  return { accessToken: signAccessToken(record.id), user: toUser(record) };
}

export async function login(input: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  const record = await findUserRecordByEmail(input.email);
  const passwordOk =
    record !== null && (await bcrypt.compare(input.password, record.passwordHash));

  if (!record || !passwordOk) {
    throw new AppError(401, "Invalid email or password");
  }

  return { accessToken: signAccessToken(record.id), user: toUser(record) };
}