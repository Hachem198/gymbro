/**
 * Input rules for the schedule routes (zod).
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

export const listQuerySchema = z
  .object({
    from: dateString,
    to: dateString,
    today: dateString.optional(),
  })
  .refine((query) => query.from <= query.to, "from must be before to")
  .refine(
    (query) =>
      (Date.parse(query.to) - Date.parse(query.from)) / 86_400_000 <= 366,
    "Range is limited to 366 days",
  );

export const todayQuerySchema = z.object({
  today: dateString.optional(),
});

export const completeSchema = z.object({
  completed: z.boolean("completed must be true or false").optional(),
});

export const weekQuerySchema = z.object({
  date: dateString.optional(),
  today: dateString.optional(),
});

export const exerciseCompletionSchema = z.object({
  isCompleted: z.boolean("isCompleted must be true or false"),
});
export const moveSchema = z.object({
  date: dateString,
  today: dateString.optional(),
});
export const logSetsSchema = z.object({
  sets: z
    .array(
      z.object({
        reps: z.number("reps must be a number").int().min(0).max(1000),
        weightKg: z.number("weightKg must be a number").min(0).max(1000),
      }),
    )
    .max(20, "At most 20 sets"),
});