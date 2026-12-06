/**
 * Input rules for objectives (zod).
 */
import { z } from "zod";

const dateString = z
  .string("Date is required")
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return (
      !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    );
  }, "Invalid date");

export const objectiveMetricSchema = z.enum([
  "custom",
  "workouts",
  "activeMinutes",
  "caloriesBurned",
  "steps",
  "distanceKm",
  "exercises",
  "volumeKg",
]);

const sharedGoalFields = {
  metric: objectiveMetricSchema,
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(80, "Title is too long")
    .optional(),
  unit: z.string().trim().max(20, "Unit is too long").optional(),
  targetValue: z
    .number("targetValue must be a number")
    .positive("targetValue must be greater than 0")
    .max(1_000_000_000, "targetValue is too large"),
};

const requiresTitle = (goal: { metric: string; title?: string }): boolean =>
  goal.metric !== "custom" || Boolean(goal.title);

const rangeGoalSchema = z
  .object({
    ...sharedGoalFields,
    recurrence: z.null(),
    startDate: dateString,
    endDate: dateString,
  })
  .refine((goal) => goal.startDate <= goal.endDate, {
    message: "endDate must be after startDate",
    path: ["endDate"],
  })
  .refine(requiresTitle, {
    message: "Title is required",
    path: ["title"],
  });

const recurringGoalSchema = z
  .object({
    ...sharedGoalFields,
    recurrence: z.enum(["daily", "weekly", "monthly"]),
    startDate: dateString.optional(),
  })
  .refine(requiresTitle, {
    message: "Title is required",
    path: ["title"],
  });

export const createGoalSchema = z.union([rangeGoalSchema, recurringGoalSchema]);
export const updateGoalSchema = createGoalSchema;

export const progressSchema = z.object({
  currentValue: z
    .number("currentValue must be a number")
    .min(0, "currentValue cannot be negative")
    .max(1_000_000_000, "currentValue is too large"),
});

export const todayQuerySchema = z.object({
  today: dateString.optional(),
});

export type CreateGoalInput = z.infer<typeof createGoalSchema>;
