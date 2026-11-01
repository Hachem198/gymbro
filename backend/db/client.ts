/**
 * One Prisma client for the process. Repositories import `prisma` from here.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { logger } from "../utils/logger";

function createClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    logger.error("DATABASE_URL is missing");
    throw new Error("DATABASE_URL is missing");
  }

  logger.info("creating postgres client");
  const adapter = new PrismaPg(
    { connectionString },
    {
      onPoolError(error) {
        logger.error("postgres pool error", error);
      },
      onConnectionError(error) {
        logger.error("postgres connection error", error);
      },
    },
  );

  return new PrismaClient({ adapter });
}

export const prisma = createClient();

export async function connectDatabase(): Promise<void> {
  logger.info("connecting to postgres");
  try {
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    logger.info("postgres connected");
  } catch (error) {
    logger.error("postgres connection failed", error);
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  logger.info("disconnecting from postgres");
  try {
    await prisma.$disconnect();
    logger.info("postgres disconnected");
  } catch (error) {
    logger.error("postgres disconnect failed", error);
    throw error;
  }
}
