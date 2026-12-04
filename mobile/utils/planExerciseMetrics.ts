import type { UserAnthropometrics } from "./computeDerivedWorkoutMetrics";

export type ExerciseKind =
  | "running"
  | "walking"
  | "inPlace"
  | "cycling"
  | "rowing"
  | "swimming"
  | "light"
  | "strength";

type KindProfile = {
  met: number;
  stepsPerMin: number;
  minPerKm: number;
};

// Cadence and pace are typical recreational values. Distance for walking and
// in-place moves is steps * step length, the same way wrist trackers report it.
const KIND_PROFILES: Record<ExerciseKind, KindProfile> = {
  running: { met: 9, stepsPerMin: 160, minPerKm: 5.5 },
  walking: { met: 3.5, stepsPerMin: 110, minPerKm: 0 },
  inPlace: { met: 8, stepsPerMin: 100, minPerKm: 0 },
  cycling: { met: 7, stepsPerMin: 0, minPerKm: 2.5 },
  rowing: { met: 7, stepsPerMin: 0, minPerKm: 5 },
  swimming: { met: 6, stepsPerMin: 0, minPerKm: 24 },
  light: { met: 3, stepsPerMin: 0, minPerKm: 0 },
  strength: { met: 6, stepsPerMin: 0, minPerKm: 0 },
};

// Matched against whole words of the slug id, so "crunch" is not a run and
// "barbell-row" is not the rowing machine.
const KIND_WORDS: [ExerciseKind, string[]][] = [
  ["light", ["stretch", "stretching", "yoga", "breathing", "mobility", "foam", "plank", "cooldown"]],
  ["cycling", ["bike", "biking", "cycling", "cycle", "spin", "spinning"]],
  ["rowing", ["rowing", "rower", "erg"]],
  ["swimming", ["swim", "swimming"]],
  ["running", ["run", "running", "jog", "jogging", "sprint", "sprints", "treadmill"]],
  ["walking", ["walk", "walking", "walks", "hike", "hiking", "stairs", "stair"]],
  [
    "inPlace",
    ["jump", "jumps", "jumping", "rope", "skipping", "skip", "burpee", "burpees", "jacks", "climber", "climbers", "skater", "skaters", "kicks", "shuffle", "hops", "bounds", "knees"],
  ],
];

export function classifyExercise(
  exerciseId: string,
  sessionType: string,
): ExerciseKind {
  const words = new Set(exerciseId.toLowerCase().split("-"));
  if (words.has("cool") && words.has("down")) return "light";
  for (const [kind, kindWords] of KIND_WORDS) {
    if (kindWords.some((word) => words.has(word))) return kind;
  }
  return sessionType === "cardio" ? "inPlace" : "strength";
}

function stepLengthM(anthropo?: UserAnthropometrics): number {
  const heightCm = anthropo?.heightCm ?? 0;
  if (heightCm <= 0) return 0.72;
  const factor = anthropo?.gender === "female" ? 0.415 : 0.413;
  return factor * (heightCm / 100);
}

export type ExerciseMetrics = {
  kind: ExerciseKind;
  durationMin: number;
  caloriesBurned: number;
  distanceKm: number;
  steps: number;
};

export function estimateExerciseMetrics(
  kind: ExerciseKind,
  durationMin: number,
  anthropo?: UserAnthropometrics,
): ExerciseMetrics {
  const profile = KIND_PROFILES[kind];
  const weightKg =
    anthropo?.weightKg && anthropo.weightKg > 0 ? anthropo.weightKg : 70;
  const steps = profile.stepsPerMin * durationMin;
  const distanceKm =
    profile.minPerKm > 0
      ? durationMin / profile.minPerKm
      : (steps * stepLengthM(anthropo)) / 1000;

  return {
    kind,
    durationMin,
    caloriesBurned: profile.met * weightKg * (durationMin / 60),
    distanceKm,
    steps,
  };
}
