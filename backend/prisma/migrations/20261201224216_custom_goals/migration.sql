-- CreateTable
CREATE TABLE "custom_goals" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "unit" TEXT,
    "target_value" DOUBLE PRECISION NOT NULL,
    "current_value" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "custom_goals_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "custom_goals_user_id_idx" ON "custom_goals"("user_id");

-- AddForeignKey
ALTER TABLE "custom_goals" ADD CONSTRAINT "custom_goals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
