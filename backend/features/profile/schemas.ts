/**
 * Input rules for the profile (zod). Values come from the shared models enums.
 */
import { Gender, Goal, Level } from "@gymbro/models";
import { z } from "zod";

const currentYear = new Date().getFullYear();

export const profileSchema = z.object({
  gender: z.enum(Gender, "Invalid gender"),
  level: z.enum(Level, "Invalid level"),
  goal: z.enum(Goal, "Invalid goal"),
  heightCm: z
    .number("Height must be a number")
    .int("Height must be a whole number")
    .min(80, "Height must be at least 80 cm")
    .max(260, "Height must be at most 260 cm"),
  weightKg: z
    .number("Weight must be a number")
    .min(20, "Weight must be at least 20 kg")
    .max(400, "Weight must be at most 400 kg"),
  yearOfBirth: z
    .number("Year of birth must be a number")
    .int("Year of birth must be a whole number")
    .min(currentYear - 100, "Year of birth is too old")
    .max(currentYear - 10, "Year of birth is too recent"),
});

export const profileUpdateSchema = profileSchema
  .partial()
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Nothing to update",
  );