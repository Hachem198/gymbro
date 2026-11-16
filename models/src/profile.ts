import type { Gender, Goal, Level } from "./fitness/enums";

export type Profile = {
  gender: Gender;
  level: Level;
  goal: Goal;
  heightCm: number;
  weightKg: number;
  yearOfBirth: number;
  updatedAt: number;
};