-- Prisma @updatedAt does not keep a database default.
ALTER TABLE "custom_goals" ALTER COLUMN "updated_at" DROP DEFAULT;
