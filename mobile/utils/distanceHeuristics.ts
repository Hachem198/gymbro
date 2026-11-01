import { Activity } from "@/lib/config/fitness";
import type { WorkoutFormData } from "../lib/types/workout";

export type UserAnthropometrics = {
  heightCm?: number;
  weightKg?: number;
  gender?: "male" | "female" | "other";
};

/**
 * Distance calculation heuristics for fitness tracking
 * Implements multiple methods to estimate distance when GPS data is unavailable
 */

// Activities that typically involve distance (for distance estimation)
const DISTANCE_BASED_ACTIVITIES = new Set<Activity>([
  Activity.RUNNING,
  Activity.CYCLING,
  Activity.HIKING,
  Activity.SWIMMING,
]);

// Average step length in meters based on research
// Male: ~0.79m, Female: ~0.66m, but varies with height
function getStepLength(anthropo?: UserAnthropometrics): number {
  if (!anthropo?.heightCm || anthropo.heightCm <= 0) {
    // Default step length if no height data
    return anthropo?.gender === "female" ? 0.66 : 0.79;
  }

  const heightM = anthropo.heightCm / 100;
  const gender = anthropo.gender === "female" ? "female" : "male";

  // Research-based formulas for step length
  if (gender === "female") {
    return 0.415 * heightM; // Female step length formula
  } else {
    return 0.413 * heightM; // Male step length formula
  }
}

// Estimate distance from steps using step length
function estimateDistanceFromSteps(
  steps: number,
  anthropo?: UserAnthropometrics,
): number {
  if (!steps || steps <= 0) return 0;

  const stepLength = getStepLength(anthropo);
  const distanceM = steps * stepLength;
  return Math.round((distanceM / 1000) * 100) / 100; // Convert to km, round to 2 decimals
}

// Estimate distance from duration and average pace
function estimateDistanceFromPace(
  durationMin: number,
  averagePace?: number,
): number {
  if (!durationMin || durationMin <= 0) return 0;

  // If we have pace data (min/km), use it
  if (averagePace && averagePace > 0) {
    const distanceKm = durationMin / averagePace;
    return Math.round(distanceKm * 100) / 100;
  }

  return 0;
}

// Estimate distance from duration and average speed
function estimateDistanceFromSpeed(
  durationMin: number,
  averageSpeed?: number,
): number {
  if (!durationMin || durationMin <= 0) return 0;

  // If we have speed data (km/h), use it
  if (averageSpeed && averageSpeed > 0) {
    const durationHours = durationMin / 60;
    const distanceKm = averageSpeed * durationHours;
    return Math.round(distanceKm * 100) / 100;
  }

  return 0;
}

// Activity-specific pace/speed heuristics based on typical performance
function getTypicalPaceForActivity(activity: Activity): number {
  // Typical paces in min/km for different activities
  const typicalPaces: Record<Activity, number> = {
    [Activity.RUNNING]: 5.5, // ~11 km/h
    [Activity.CYCLING]: 2.5, // ~24 km/h
    [Activity.HIKING]: 8.0, // ~7.5 km/h
    [Activity.SWIMMING]: 2.0, // ~30 km/h (swimming is much faster pace)
    [Activity.YOGA]: 0, // No distance
    [Activity.HIIT]: 4.0, // ~15 km/h (if running component)
    [Activity.STRENGTH]: 0, // No distance
    [Activity.MOBILITY]: 0, // No distance
    [Activity.OTHER]: 0, // Unknown
    [Activity.PILATES]: 0, // No distance
  };

  return typicalPaces[activity] || 0;
}

// Estimate distance using activity-specific typical pace
function estimateDistanceFromTypicalPace(
  activity: Activity,
  durationMin: number,
): number {
  if (!durationMin || durationMin <= 0) return 0;

  const typicalPace = getTypicalPaceForActivity(activity);
  if (typicalPace <= 0) return 0;

  const distanceKm = durationMin / typicalPace;
  return Math.round(distanceKm * 100) / 100;
}

// Heart rate based distance estimation (advanced heuristic)
// Higher heart rate typically indicates higher intensity = faster pace
function estimateDistanceFromHeartRate(
  activity: Activity,
  durationMin: number,
  heartRateAvg?: number,
  anthropo?: UserAnthropometrics,
): number {
  if (!durationMin || durationMin <= 0 || !heartRateAvg || heartRateAvg <= 0) {
    return 0;
  }

  // Only apply to distance-based activities
  if (!DISTANCE_BASED_ACTIVITIES.has(activity)) return 0;

  // Estimate max heart rate if not available
  const age = 30; // Default age if not available
  const maxHR = 220 - age;
  const intensity = heartRateAvg / maxHR;

  // Adjust typical pace based on heart rate intensity
  const typicalPace = getTypicalPaceForActivity(activity);
  if (typicalPace <= 0) return 0;

  // Higher intensity = faster pace (lower min/km)
  const adjustedPace = typicalPace * (1.2 - intensity * 0.4); // Adjust based on intensity
  const distanceKm = durationMin / adjustedPace;

  return Math.round(distanceKm * 100) / 100;
}

// Main distance estimation function that tries multiple heuristics
export function estimateDistance(
  workout: WorkoutFormData,
  anthropo?: UserAnthropometrics,
): number {
  const {
    activityType,
    durationMin,
    distanceKm,
    steps,
    averagePace,
    averageSpeed,
    heartRateAvg,
  } = workout;

  // If distance is already provided, use it
  if (distanceKm && distanceKm > 0) {
    return distanceKm;
  }

  // Only estimate for activities that involve distance
  if (
    !activityType ||
    !DISTANCE_BASED_ACTIVITIES.has(activityType as Activity)
  ) {
    return 0;
  }

  if (!durationMin || durationMin <= 0) {
    return 0;
  }

  // Try different heuristics in order of reliability

  // 1. Use provided pace data (most reliable)
  if (averagePace && averagePace > 0) {
    const distance = estimateDistanceFromPace(durationMin, averagePace);
    if (distance > 0) return distance;
  }

  // 2. Use provided speed data
  if (averageSpeed && averageSpeed > 0) {
    const distance = estimateDistanceFromSpeed(durationMin, averageSpeed);
    if (distance > 0) return distance;
  }

  // 3. Use steps data
  if (steps && steps > 0) {
    const distance = estimateDistanceFromSteps(steps, anthropo);
    if (distance > 0) return distance;
  }

  // 4. Use heart rate data (if available)
  if (heartRateAvg && heartRateAvg > 0) {
    const distance = estimateDistanceFromHeartRate(
      activityType as Activity,
      durationMin,
      heartRateAvg,
      anthropo,
    );
    if (distance > 0) return distance;
  }

  // 5. Use typical pace for activity (least reliable)
  const distance = estimateDistanceFromTypicalPace(
    activityType as Activity,
    durationMin,
  );
  return distance;
}

// Haversine formula for GPS coordinates (if available in future)
export function calculateDistanceFromCoordinates(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 100) / 100;
}
