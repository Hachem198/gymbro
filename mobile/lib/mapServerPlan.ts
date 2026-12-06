import { BodyPart, type Environment } from "@/lib/config/fitness";
import type {
  FitnessPlanExercise,
  FitnessWeekSchedule,
  FitnessWorkout,
  GymbroPlan,
  GymbroScheduleWorkout,
} from "@/lib/types/fitness";

export type ServerPlanExercise = {
  id: string;
  name: string;
  bodyPart: string | null;
};

export type ServerWorkoutExercise = {
  exerciseId: string;
  position: number;
  sets: number | null;
  reps: number[] | null;
  notes: string | null;
  isCompleted: boolean;
};

export type ServerPlanWorkout = {
  id: number;
  date: string;
  type: string;
  name: string;
  durationMin: number;
  completed: boolean;
  exercises: ServerWorkoutExercise[];
};

export type ServerPlan = {
  id: number;
  name: string;
  goal: string;
  level: string;
  durationInWeeks: number;
  startDate: string;
  sessionsPerWeek: number;
  environments: string[];
  bodyParts: string[];
  equipment: string[];
  notes: string | null;
  status: string;
  previousPlanId: number | null;
  endDate: string | null;
  exercises: ServerPlanExercise[];
  workouts: ServerPlanWorkout[];
};

export type MappedPlan = GymbroPlan & {
  planId: string;
  weeklySchedules: FitnessWeekSchedule[];
};

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function utcMidnight(date: string): number {
  return Date.parse(date + "T00:00:00Z");
}

const BODY_PART_VALUES = new Set<string>(Object.values(BodyPart));

function exerciseBodyParts(bodyPart: string | null | undefined): BodyPart[] {
  if (!bodyPart) return [];
  if (!BODY_PART_VALUES.has(bodyPart)) {
    console.error("Unknown exercise body part", bodyPart);
    return [];
  }
  return [bodyPart as BodyPart];
}

function sessionType(type: string): FitnessWorkout["type"] {
  return type === "cardio" ? "cardio" : "strength";
}

function firstPrescriptions(
  workouts: ServerPlanWorkout[],
): Map<string, { sets: number | null; reps: number[] | null }> {
  const prescriptions = new Map<
    string,
    { sets: number | null; reps: number[] | null }
  >();
  for (const workout of workouts) {
    for (const row of workout.exercises) {
      if (prescriptions.has(row.exerciseId)) continue;
      prescriptions.set(row.exerciseId, { sets: row.sets, reps: row.reps });
    }
  }
  return prescriptions;
}

function weekOneSchedules(server: ServerPlan): FitnessWeekSchedule[] {
  const start = utcMidnight(server.startDate);
  const byDay = new Map<number, FitnessWorkout[]>();

  for (const workout of server.workouts) {
    const date = utcMidnight(workout.date);
    if (date < start || date >= start + WEEK_MS) continue;
    const dayInWeek = new Date(workout.date + "T00:00:00Z").getUTCDay();
    const sessions = byDay.get(dayInWeek) ?? [];
    sessions.push({
      workoutId: String(workout.id),
      type: sessionType(workout.type),
      name: workout.name,
      durationMin: workout.durationMin,
      exercisesIds: workout.exercises.map((row) => row.exerciseId),
    });
    byDay.set(dayInWeek, sessions);
  }

  return [...byDay.entries()]
    .sort((left, right) => left[0] - right[0])
    .map(([dayInWeek, workouts]) => ({ dayInWeek, workouts }));
}

export type ServerWorkoutDetail = {
  id: string;
  planId: string;
  date: string;
  type: string;
  name: string;
  durationMin: number;
  completed: boolean;
  exercises: { exerciseId: string; isCompleted: boolean }[];
};

export function mapWorkoutDetail(
  current: GymbroScheduleWorkout,
  detail: ServerWorkoutDetail,
): GymbroScheduleWorkout {
  return {
    ...current,
    planId: detail.planId,
    date: Date.parse(`${detail.date}T00:00:00Z`),
    type: detail.type,
    name: detail.name,
    durationMin: detail.durationMin,
    completed: detail.completed,
    exercisesIds: detail.exercises.map((row) => ({
      exerciseId: row.exerciseId,
      isCompleted: row.isCompleted,
    })),
    updatedAt: Date.now(),
  };
}

export function mapServerPlan(server: ServerPlan): {
  plan: MappedPlan;
  workouts: GymbroScheduleWorkout[];
} {
  const planId = String(server.id);
  const now = Date.now();
  const prescriptions = firstPrescriptions(server.workouts);
  const exercises: FitnessPlanExercise[] = server.exercises.map((exercise) => {
    const first = prescriptions.get(exercise.id);
    const mapped: FitnessPlanExercise = {
      exerciseId: exercise.id,
      name: exercise.name,
      gifUrl: "",
      bodyParts: exerciseBodyParts(exercise.bodyPart),
      targetMuscles: [],
      secondaryMuscles: [],
      equipments: [],
      instructions: [],
    };
    if (first?.sets != null) mapped.sets = first.sets;
    if (first?.reps != null) mapped.reps = first.reps;
    return mapped;
  });

  const plan: MappedPlan = {
    _id: planId,
    planId,
    userId: "",
    name: server.name,
    goal: server.goal,
    level: server.level,
    environments: server.environments as Environment[],
    language: "",
    planDurationInWeeks: server.durationInWeeks,
    planStartDate: server.startDate,
    sessionsPerWeek: server.sessionsPerWeek,
    status: server.status === "replaced" ? "replaced" : "active",
    previousPlanId:
      server.previousPlanId === null ? null : String(server.previousPlanId),
    endDate: server.endDate,
    exercises,
    weeklySchedules: weekOneSchedules(server),
    createdAt: now,
    updatedAt: now,
  };

  const workouts: GymbroScheduleWorkout[] = server.workouts.map((workout) => ({
    _id: String(workout.id),
    userId: "",
    planId,
    date: utcMidnight(workout.date),
    type: workout.type,
    name: workout.name,
    durationMin: workout.durationMin,
    exercisesIds: workout.exercises.map((row) => ({
      exerciseId: row.exerciseId,
      isCompleted: row.isCompleted,
    })),
    completed: workout.completed,
    createdAt: now,
    updatedAt: now,
  }));

  return { plan, workouts };
}
