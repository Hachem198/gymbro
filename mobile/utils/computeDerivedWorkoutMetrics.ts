import { Activity } from "@/lib/config/fitness";
import type { WorkoutFormData } from "../lib/types/workout";
import { estimateDistance } from "./distanceHeuristics";

export type UserAnthropometrics = {
  heightCm?: number;
  weightKg?: number;
  gender?: "male" | "female" | "other";
};

export type DerivedMetrics = Pick<
  WorkoutFormData,
  "caloriesBurned" | "steps" | "distanceKm"
>;

// Activities that involve stepping motions (for step computation)
// Based on research: only activities that inherently involve stepping should compute steps
const STEP_BASED_ACTIVITIES = new Set<Activity>([
  Activity.RUNNING,
  Activity.HIKING,
  // Note: Walking would be included if we had it as an activity
  // Activities like CYCLING, SWIMMING, YOGA, PILATES, STRENGTH, HIIT, MOBILITY do NOT involve steps
]);

// Simple MET table ignoring intensity per request
// Sources (heuristic averages from research):
// - Running 8 km/h: ~8.3 MET; 10 km/h: ~10 MET; choose 9
// - Cycling (leisure ~16-19 km/h): ~6-8 MET; choose 7
// - Walking brisk: ~3.8 MET; choose 3.5
// - Hiking: ~6 MET
// - Swimming moderate: ~6 MET
// - HIIT (varies widely): ~8 MET (fallback)
// - Strength: ~6 MET
// - Yoga/Pilates/Mobility: ~3 MET
// - Other: 0 (not supported)
const MET_BY_ACTIVITY: Record<Activity, number> = {
  [Activity.RUNNING]: 9,
  [Activity.CYCLING]: 7,
  [Activity.SWIMMING]: 6,
  [Activity.HIKING]: 6,
  [Activity.YOGA]: 3,
  [Activity.HIIT]: 8,
  [Activity.STRENGTH]: 6,
  [Activity.MOBILITY]: 3,
  [Activity.OTHER]: 0,
  [Activity.PILATES]: 3,
};

export function getMetForActivity(activity?: Activity): number {
  if (!activity) return 0;
  return MET_BY_ACTIVITY[activity] ?? 0;
}

// Estimate steps if distance is present and steps missing, using per-step length
// Only compute for activities that involve stepping motions
// Heuristic: per-step length ≈ 0.413 (male) / 0.415 (female) * height
// If no height, use 0.72 m per step baseline
export function estimateStepsFromDistance(
  activity?: Activity,
  distanceKm?: number,
  anthropo?: UserAnthropometrics,
): number {
  // Only compute steps for activities that involve stepping
  if (!activity || !STEP_BASED_ACTIVITIES.has(activity)) {
    return 0;
  }

  if (!distanceKm || distanceKm <= 0) return 0;

  const heightM =
    (anthropo?.heightCm ?? 0) > 0 ? anthropo!.heightCm! / 100 : undefined;
  const sex = anthropo?.gender === "female" ? "female" : "male"; // default male if unknown
  const perStepM = heightM
    ? (sex === "female" ? 0.415 : 0.413) * heightM
    : 0.72;
  if (perStepM <= 0) return 0;
  const steps = Math.round((distanceKm * 1000) / perStepM);
  return steps > 0 ? steps : 0;
}

// Estimate calories using MET formula: kcal = MET * weightKg * hours
// If no weight, fallback to body-mass-free estimate using distance for run/walk
function estimateCalories(
  activity?: Activity,
  durationMin?: number,
  weightKg?: number,
  distanceKm?: number,
): number {
  const met = getMetForActivity(activity);
  if (!durationMin || durationMin <= 0 || met === 0) return 0;
  const hours = durationMin / 60;
  if (weightKg && weightKg > 0) {
    return Math.round(met * weightKg * hours);
  }
  // Fallbacks when weight unknown
  // Walking/Running: ~60–80 kcal per km; pick 60 as conservative
  if (activity === Activity.RUNNING || activity === Activity.HIKING) {
    return distanceKm && distanceKm > 0 ? Math.round(distanceKm * 70) : 0;
  }
  if (
    activity === Activity.MOBILITY ||
    activity === Activity.YOGA ||
    activity === Activity.PILATES
  ) {
    return Math.round(3 * 70 * hours); // assume 70kg default
  }
  return 0;
}

export function computeDerivedWorkoutMetrics(
  input: WorkoutFormData,
  anthropo?: UserAnthropometrics,
): DerivedMetrics {
  const caloriesAlready =
    Number.isFinite(input.caloriesBurned!) && input.caloriesBurned! > 0;
  const stepsAlready = Number.isFinite(input.steps!) && input.steps! > 0;
  const distanceAlready =
    Number.isFinite(input.distanceKm!) && input.distanceKm! > 0;

  const activity = input.activityType as Activity | undefined;
  const durationMin = input.durationMin;
  const distanceKm = input.distanceKm;
  const weightKg = anthropo?.weightKg;

  const derived: DerivedMetrics = {
    caloriesBurned: input.caloriesBurned,
    steps: input.steps,
    distanceKm: input.distanceKm,
  };

  // Compute distance using heuristics if not provided
  if (!distanceAlready) {
    const estDistance = estimateDistance(input, anthropo);
    derived.distanceKm = estDistance || 0;
  }

  // Only compute steps for activities that involve stepping motions
  if (!stepsAlready) {
    // Use computed distance if available, otherwise use original distance
    const distanceToUse = derived.distanceKm || distanceKm;
    const estSteps = estimateStepsFromDistance(
      activity,
      distanceToUse,
      anthropo,
    );
    derived.steps = estSteps || 0;
  }

  // Compute calories for all activities (if MET > 0)
  if (!caloriesAlready) {
    // Use computed distance if available, otherwise use original distance
    const distanceToUse = derived.distanceKm || distanceKm;
    const estCalories = estimateCalories(
      activity,
      durationMin,
      weightKg,
      distanceToUse,
    );
    derived.caloriesBurned = estCalories || 0;
  }

  return derived;
}
