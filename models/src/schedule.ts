export type WorkoutStatus = "upcoming" | "done" | "missed";

export type ScheduledWorkout = {
  id: string;
  planId: string;
  date: string; // "YYYY-MM-DD"
  type: string;
  name: string;
  durationMin: number;
  completed: boolean;
  status: WorkoutStatus;
};

export type ScheduledExercise = {
  exerciseId: string;
  name: string;
  gifUrl: string;
  bodyPart: string;
  equipment: string;
  targetMuscles: string[];
  instructions: string[];
  position: number;
  sets: number | null;
  reps: number[];
  performedReps: number[];
  performedWeights: number[];
  isCompleted: boolean;
};

export type ScheduledWorkoutDetail = ScheduledWorkout & {
  exercises: ScheduledExercise[];
};
export type WeekSummary = {
  from: string;
  to: string;
  planned: number;
  done: number;
  missed: number;
  upcoming: number;
  percent: number;
};
export type Streak = { current: number; best: number };
export type Stats = {
  completed: number;
  missed: number;
  upcoming: number;
  completionRate: number;
  totalMinutes: number;
  totalVolumeKg: number;
};
export type GoalStatus = "active" | "achieved" | "expired";

export type ObjectiveMetric =
  | "custom"
  | "workouts"
  | "activeMinutes"
  | "caloriesBurned"
  | "steps"
  | "distanceKm"
  | "exercises"
  | "volumeKg";

export type ObjectiveRecurrence = "daily" | "weekly" | "monthly";

export type CustomGoalItem = {
  id: string;
  title: string;
  unit: string | null;
  metric: ObjectiveMetric;
  recurrence: ObjectiveRecurrence | null;
  targetValue: number;
  currentValue: number;
  startDate: string; // "YYYY-MM-DD"
  endDate: string | null;
  periodStart: string; // "YYYY-MM-DD"
  periodEnd: string; // "YYYY-MM-DD"
  isAuto: boolean;
  active: boolean;
  successRate: number; // 0 à 100
  status: GoalStatus;
};