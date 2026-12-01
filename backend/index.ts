/**
 * Process entry. Builds the Express app, mounts middleware and feature
 * routers, and listens. Feature code does not live here.
 */
import "dotenv/config";
import express from "express";
import { connectDatabase, disconnectDatabase, prisma } from "./db/client";
import { authRouter } from "./features/auth/router";
import { plansRouter } from "./features/plans/router";
import { profileRouter } from "./features/profile/router";
import { scheduleRouter } from "./features/schedule/router";
import { userRouter } from "./features/user/router";
import { errorHandler } from "./middlewares/errorHandler";
import { notFound } from "./middlewares/notFound";
import { requestLogger } from "./middlewares/requestLogger";
import { asyncHandler } from "./utils/asyncHandler";
import { logger } from "./utils/logger";
import { sendFailure, sendSuccess } from "./utils/respond";
import { goalsRouter } from "./features/goals/router";
const port = Number(process.env.PORT) || 4000;
const app = express();

app.use(express.json());
app.use(requestLogger);

app.get(
  "/health",
  asyncHandler(async (_req, res) => {
    logger.info("health check");
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      logger.error("health check database ping failed", error);
      sendFailure(res, 503, "Database unavailable");
      return;
    }
    sendSuccess(res, { status: "ok" as const });
  }),
);

app.use("/auth", authRouter);
app.use("/users", userRouter);
app.use("/profile", profileRouter);
app.use("/plans", plansRouter);
app.use("/plan-workouts", scheduleRouter);
app.use("/goals", goalsRouter);

app.use(notFound);
app.use(errorHandler);

async function main(): Promise<void> {
  await connectDatabase();

  const server = app.listen(port, () => {
    logger.info(`listening on ${port}`);
  });

  server.on("error", (error) => {
    logger.error("server failed to start", error);
    disconnectDatabase()
      .catch((disconnectError) => {
        logger.error("postgres disconnect failed", disconnectError);
      })
      .finally(() => {
        process.exit(1);
      });
  });

  const shutdown = (signal: string): void => {
    logger.info(`shutting down on ${signal}`);
    server.close(() => {
      disconnectDatabase()
        .catch((error) => {
          logger.error("postgres disconnect failed", error);
        })
        .finally(() => {
          process.exit(0);
        });
    });
  };

  process.on("SIGINT", () => {
    shutdown("SIGINT");
  });
  process.on("SIGTERM", () => {
    shutdown("SIGTERM");
  });
}

main().catch((error) => {
  logger.error("startup failed", error);
  process.exit(1);
});
