-- AlterTable
ALTER TABLE "plan_workout_exercises" ADD COLUMN     "performed_reps" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
ADD COLUMN     "performed_weights" DOUBLE PRECISION[] DEFAULT ARRAY[]::DOUBLE PRECISION[];
