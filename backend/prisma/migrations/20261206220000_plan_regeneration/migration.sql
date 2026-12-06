-- AlterTable
ALTER TABLE "plans" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'active',
ADD COLUMN "previous_plan_id" INTEGER,
ADD COLUMN "profile_snapshot" JSONB;

-- CreateIndex
CREATE INDEX "plans_previous_plan_id_idx" ON "plans"("previous_plan_id");

-- AddForeignKey
ALTER TABLE "plans" ADD CONSTRAINT "plans_previous_plan_id_fkey" FOREIGN KEY ("previous_plan_id") REFERENCES "plans"("id") ON DELETE SET NULL ON UPDATE CASCADE;
