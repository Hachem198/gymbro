/**
 * Input rules for plans (zod). Request values come from the shared models enums.
 * The weekly plan is what the generator returns for one week.
 */
import { BodyPart, Environment, Goal, Level } from "@gymbro/models";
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

const weekCounts = [4, 8, 12, 16, 24] as const;

export const planRequestSchema = z.object({
  goal: z.enum(Goal, "Invalid goal"),
  environments: z
    .array(z.enum(Environment, "Invalid environment"))
    .min(1, "Pick at least one environment"),
  bodyParts: z.array(z.string()).default([]),
  equipment: z.array(z.string()).default([]),
  sessionsPerWeek: z
    .number("Sessions per week must be a number")
    .int("Sessions per week must be a whole number")
    .min(1, "Sessions per week must be at least 1")
    .max(7, "Sessions per week must be at most 7")
    .default(3),
  level: z.enum(Level, "Invalid level").default(Level.INTERMEDIATE),
  durationInWeeks: z
    .union(
      weekCounts.map((weeks) => z.literal(weeks)),
      "Duration must be 4, 8, 12, 16, or 24 weeks",
    )
    .default(8),
  notes: z
    .string("Notes must be a string")
    .max(500, "Notes must be at most 500 characters")
    .optional(),
  startDate: dateString,
});

export type PlanRequest = z.infer<typeof planRequestSchema>;

export type PlanSpec = Omit<PlanRequest, "durationInWeeks"> & {
  durationInWeeks: number;
};

export const regenerateRequestSchema = z.object({
  durationInWeeks: z
    .number("Duration must be a number")
    .int("Duration must be a whole number")
    .min(1, "Duration must be at least 1 week")
    .max(24, "Duration must be at most 24 weeks"),
  goal: z.enum(Goal, "Invalid goal").optional(),
  level: z.enum(Level, "Invalid level").optional(),
  startDate: dateString,
});

export type RegenerateRequest = z.infer<typeof regenerateRequestSchema>;

const workoutTypes = ["strength", "cardio"] as const;

export const exerciseItemSchema = z.object({
  name: z.string(),
  bodyPart: z.enum(BodyPart, "Invalid body part"),
  sets: z.number().int().min(1).max(8).nullable(),
  reps: z.array(z.number().int().min(1)).nullable(),
  notes: z.string().nullable(),
});

export const sessionSchema = z.object({
  day: z.number().int().min(1).max(7),
  type: z.enum(workoutTypes),
  name: z.string(),
  durationMin: z.number().int().min(10).max(120),
  exercises: z.array(exerciseItemSchema).min(1),
});

export const subAgentOutputSchema = z.object({
  sessions: z.array(sessionSchema.omit({ day: true })),
});

export const weeklyPlanSchema = z.object({
  name: z.string(),
  sessions: z.array(sessionSchema).min(1),
});

export type WeeklyPlan = z.infer<typeof weeklyPlanSchema>;
