/**
 * SMTP sender. Defaults to the local Mailpit inbox from docker compose
 * (SMTP 1025, web UI http://localhost:8025). Override with SMTP_* env vars.
 */
import nodemailer from "nodemailer";
import { logger } from "./logger";

type OutgoingMail = {
  to: string;
  subject: string;
  text: string;
};

function smtpSettings() {
  const port = Number(process.env.SMTP_PORT ?? 1025);
  const user = process.env.SMTP_USER;
  return {
    host: process.env.SMTP_HOST ?? "localhost",
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: user ? { user, pass: process.env.SMTP_PASS ?? "" } : undefined,
    from: process.env.SMTP_FROM ?? "Gymbro <noreply@gymbro.local>",
  };
}

export async function sendMail(message: OutgoingMail): Promise<void> {
  const settings = smtpSettings();
  logger.info(`sending email to ${message.to} via ${settings.host}:${settings.port}`);

  const transporter = nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.secure,
    auth: settings.auth,
  });

  try {
    const info = await transporter.sendMail({
      from: settings.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
    });
    logger.info(`email sent to ${message.to} id=${info.messageId}`);
  } catch (error) {
    logger.error(`email failed to ${message.to}`, error);
    throw error;
  }
}
