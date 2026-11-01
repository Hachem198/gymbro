import type {
  Equipment,
  Gender,
  BodyPart,
  Level,
  Muscle,
  Activity,
  Environment,
  Goal,
} from "./enums";

export type FitnessUserProfile = {
  _id: string;
  userId: string;
  gender: Gender;
  level: Level;
  heightCm: number;
  weightKg: number;
  yearOfBirth: number;
  healthCondition?: string;
  overallGoal: Goal;
  timeZone: string;
  createdAt: number;
  updatedAt: number;
};

export type StrengthExercise = {
  exerciseId: string;
  name: string;
  bodyParts: BodyPart[];
  targetMuscles: Muscle[];
  secondaryMuscles: Muscle[];
  gifUrl: string;
  sets: number;
  reps: number[];
  equipments: Equipment[];
  restTime: number;
  instructions: string[];
};

export type CardioExercise = {
  exerciseId: string;
  name: string;
  bodyParts: BodyPart[];
  targetMuscles: Muscle[];
  secondaryMuscles: Muscle[];
  gifUrl: string;
  sets?: number;
  reps?: number[];
  equipments: Equipment[];
  restTime?: number;
  instructions: string[];
};

export type Workout = {
  name: string;
  durationMin: number;
  exercises: (StrengthExercise | CardioExercise)[];
};

export type StrengthAgentResult = {
  workouts: Workout[];
};

export type CardioAgentResult = {
  workouts: Workout[];
};

export interface FitnessBuddyPlan
  extends Omit<PlanGeneratorAgentResult, "weeklySchedules"> {
  _id: string;
  userId: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface PlanGeneratorAgentResult {
  goal: string;
  level: string;
  environments?: Environment[];
  name: string;
  language: string;
  planDurationInWeeks: number;
  planStartDate: string; // "YYYY-MM-DD"
  sessionsPerWeek: number;
  nutritionPlan?: FitnessNutritionPlan;
  weeklySchedules: FitnessWeekSchedule[];
  exercises: FitnessPlanExercise[];
}

export type FitnessWorkout = {
  workoutId: string;
  type: "strength" | "cardio";
  name: string;
  durationMin: number;
  targetKm?: number; // only for exercises that require running
  exercisesIds: string[];
  notes?: string;
};

export type FitnessNutritionPlan = {
  proteinsPerDay: number;
  carbohydratesPerDay: number;
  fatsPerDay: number;
  caloriesPerDay: number;
  meals: {
    name: string; // e.g "Breakfast"
    foods: {
      name: string;
      quantity: number;
      unit: "g" | "ml" | "piece";
    }[];
  }[];
  notes?: string;
};

export type FitnessWeekSchedule = {
  dayInWeek: number; // 0-6, Sunday is 0, Monday is 1, etc.
  workouts: FitnessWorkout[];
};

export interface FitnessBuddyScheduleWorkout {
  _id: string;
  userId: string;
  planId: string;
  date: number;
  type: string;
  name: string;
  durationMin: number;
  targetKm?: number; // only for exercises that require running
  exercisesIds: {
    exerciseId: string;
    isCompleted?: boolean;
  }[];
  notes?: string;
  completed?: boolean;
  createdAt: number;
  updatedAt: number;
}

export type FitnessPlanExercise = {
  exerciseId: string;
  name: string;
  bodyParts?: BodyPart[];
  targetMuscles: Muscle[];
  secondaryMuscles: Muscle[];
  gifUrl: string;
  sets?: number;
  reps?: number[];
  targetKm?: number; // only for exercises that require running
  equipments?: Equipment[];
  restTime?: number;
  instructions: string[];
  tips?: string[];
};

export type FitnessChallenge = {
  _id: string;
  userId: string;
  period: "daily" | "weekly" | "monthly";
  type:
    | "steps"
    | "caloriesBurned"
    | "distanceKm"
    | "durationMin"
    | "walks"
    | "runs"
    | "activities"
    | "workouts";
  targetNumber: number;
  current?: number;
  percentage?: number;
  isCompleted?: boolean;
  active: boolean;
  createdAt: number;
  updatedAt: number;
};

export interface FitnessStatsWithChallenges {
  challenges: FitnessChallenge[];
  weeklyStats: FitnessStats;
  todayStats: FitnessStats;
  monthlyStats: FitnessStats;
}

export type FitnessStats = {
  minutes: number;
  distanceKm: number;
  durationMin: number;
  caloriesBurned: number;
  steps: number;
  heartRateAvg: number;
  heartRateMax: number;
  averageSpeed: number;
  averagePace: number;
  activities: Record<Activity, { occurrences: number }>;
  workouts: number;
};

export interface NutritionAgentResult {
  nutritionPlan: {
    proteinsPerDay: number;
    carbohydratesPerDay: number;
    fatsPerDay: number;
    caloriesPerDay: number;
    meals: [
      {
        name: string;
        foods: [{ name: string; quantity: number; unit: "g" | "ml" | "piece" }];
      },
    ];
    notes?: string;
  };
}
