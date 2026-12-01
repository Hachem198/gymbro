/**
 * Input rules for the custom goals (zod).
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

export const createGoalSchema = z
  .object({
    title: z
      .string("Title is required")
      .trim()
      .min(1, "Title is required")
      .max(80, "Title is too long"),
    unit: z.string().trim().max(20, "Unit is too long").optional(),
    targetValue: z
      .number("targetValue must be a number")
      .positive("targetValue must be greater than 0")
      .max(1_000_000_000, "targetValue is too large"),
    startDate: dateString,
    endDate: dateString,
  })
  .refine((goal) => goal.startDate <= goal.endDate, {
    message: "endDate must be after startDate",
    path: ["endDate"],
  });

export const progressSchema = z.object({
  currentValue: z
    .number("currentValue must be a number")
    .min(0, "currentValue cannot be negative")
    .max(1_000_000_000, "currentValue is too large"),
});

export type CreateGoalInput = z.infer<typeof createGoalSchema>;