/**
 * Auth business rules. Calls the repository. Does not touch req or res.
 */
import { randomInt } from "node:crypto";
import type { User } from "@gymbro/models";
import bcrypt from "bcryptjs";
import { AppError } from "../../utils/AppError";
import { logger } from "../../utils/logger";
import {
  createPasswordReset,
  createUserRecord,
  findLatestPasswordReset,
  findUserRecordByEmail,
  resetPasswordRecord,
  toUser,
} from "./repository";
import { sendPasswordResetEmail } from "./mail";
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

const RESET_CODE_TTL_MIN = 15;

export async function requestPasswordReset(
  email: string,
): Promise<{ message: string; resetCode?: string }> {
  // même réponse que l'e-mail existe ou non, pour ne pas révéler les comptes
  const message = "If this email exists, a reset code has been created";
  const record = await findUserRecordByEmail(email);
  if (!record) return { message };

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const codeHash = await bcrypt.hash(code, SALT_ROUNDS);
  const expiresAt = new Date(Date.now() + RESET_CODE_TTL_MIN * 60 * 1000);
  await createPasswordReset({ userId: record.id, codeHash, expiresAt });
  logger.info(`password reset created for ${email}, sending code`);

  try {
    await sendPasswordResetEmail(email, code, RESET_CODE_TTL_MIN);
  } catch (error) {
    logger.error(`password reset email failed for ${email}`, error);
    throw new AppError(503, "Could not send reset email");
  }

  // démo locale : renvoyer le code dans le JSON seulement si on l'active
  return process.env.RESET_CODE_IN_RESPONSE === "true"
    ? { message, resetCode: code }
    : { message };
}

export async function resetPassword(input: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<{ message: string }> {
  const invalid = new AppError(400, "Invalid or expired code");

  const record = await findUserRecordByEmail(input.email);
  if (!record) throw invalid;

  const reset = await findLatestPasswordReset(record.id);
  if (!reset || reset.expiresAt < new Date()) throw invalid;

  const codeOk = await bcrypt.compare(input.code, reset.codeHash);
  if (!codeOk) throw invalid;

  const passwordHash = await bcrypt.hash(input.newPassword, SALT_ROUNDS);
  await resetPasswordRecord(record.id, reset.id, passwordHash);
  return { message: "Password updated" };
}