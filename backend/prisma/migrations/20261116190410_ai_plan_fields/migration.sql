-- AlterTable
ALTER TABLE "exercises" ALTER COLUMN "gif_url" DROP NOT NULL,
ALTER COLUMN "body_part" DROP NOT NULL,
ALTER COLUMN "equipment" DROP NOT NULL;

-- AlterTable
ALTER TABLE "plan_workout_exercises" ADD COLUMN     "notes" TEXT;

-- AlterTable
ALTER TABLE "plans" ADD COLUMN     "body_parts" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "environments" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "equipment" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "notes" TEXT;
