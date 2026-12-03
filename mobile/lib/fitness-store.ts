import { create } from "zustand";
import {
  ACTIVITIES,
  Activity,
  BodyPart,
  Equipment,
  Environment,
  Goal,
  Level,
  Muscle,
} from "@/lib/config/fitness";
import type {
  GymbroPlan,
  GymbroScheduleWorkout,
  FitnessChallenge,
  FitnessNutritionPlan,
  FitnessPlanExercise,
  FitnessStats,
  FitnessStatsWithChallenges,
  FitnessUserProfile,
  FitnessWeekSchedule,
  PlanGeneratorAgentResult,
} from "@/lib/types/fitness";
import type { WorkoutFormData } from "./types/workout";
import { api } from "./api";
import { mapWorkoutDetail, type ServerWorkoutDetail } from "./mapServerPlan";
import { showErrorToast } from "./toast";

const USER_ID = "local-user";

export type LoggedWorkout = WorkoutFormData & {
  _id: string;
  _creationTime: number;
  userId: string;
  createdAt: number;
  updatedAt?: number;
};

export type StatsPeriod = "daily" | "weekly" | "monthly";

export type ProfileInput = {
  gender: FitnessUserProfile["gender"];
  heightCm: number;
  level: FitnessUserProfile["level"];
  yearOfBirth: number;
  weightKg: number;
  healthCondition?: string;
  overallGoal: FitnessUserProfile["overallGoal"];
  timeZone: string;
};

export type ChallengeInput = {
  period: FitnessChallenge["period"];
  type: FitnessChallenge["type"];
  targetNumber: number;
  active: boolean;
};

export type LocalPlanDraft = PlanGeneratorAgentResult & { planId: string };

type FitnessState = {
  profile: FitnessUserProfile | null;
  plans: GymbroPlan[];
  planWorkouts: GymbroScheduleWorkout[];
  loggedWorkouts: LoggedWorkout[];
  challenges: FitnessChallenge[];
  upsertProfile: (input: ProfileInput) => string;
  createWorkout: (workout: WorkoutFormData) => string;
  createChallenge: (input: ChallengeInput) => string;
  updateChallenge: (id: string, input: ChallengeInput) => void;
  deleteChallenge: (id: string) => void;
  deletePlan: (planId: string) => void;
  togglePlanWorkoutExercise: (planWorkoutId: string, exerciseId: string) => void;
  setExerciseCompleted: (
    planWorkoutId: string,
    exerciseId: string,
    isCompleted: boolean,
  ) => Promise<void>;
  setWorkoutCompleted: (planWorkoutId: string, completed: boolean) => Promise<void>;
  moveWorkout: (planWorkoutId: string, date: string) => Promise<void>;
  commitGeneratedPlan: (draft: LocalPlanDraft) => void;
  saveExpandedPlan: (plan: GymbroPlan, workouts: GymbroScheduleWorkout[]) => void;
  replacePlans: (plans: GymbroPlan[], workouts: GymbroScheduleWorkout[]) => void;
};

function failureMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

async function patchWorkout(
  path: string,
  body: unknown,
  previous: GymbroScheduleWorkout[],
  apply: (detail: ServerWorkoutDetail) => void,
): Promise<void> {
  try {
    const detail = await api<ServerWorkoutDetail>(path, { method: "PATCH", body });
    apply(detail);
    console.log("Workout updated", {
      id: detail.id,
      completed: detail.completed,
    });
  } catch (error) {
    console.error("Failed to update workout", path, error);
    useFitnessStore.setState({ planWorkouts: previous });
    showErrorToast(failureMessage(error, "Failed to update workout"));
    throw error;
  }
}

const createId = (prefix: string): string =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

const startOfLocalDay = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const addDays = (timestamp: number, days: number): number => {
  const date = new Date(timestamp);
  date.setDate(date.getDate() + days);
  return date.getTime();
};

const periodBounds = (
  period: StatsPeriod,
  anchor: number,
): { start: number; end: number } => {
  const anchorDate = new Date(anchor);
  if (period === "daily") {
    const start = startOfLocalDay(anchorDate);
    return { start, end: addDays(start, 1) };
  }
  if (period === "weekly") {
    const startDate = new Date(startOfLocalDay(anchorDate));
    startDate.setDate(startDate.getDate() - startDate.getDay());
    const start = startDate.getTime();
    return { start, end: addDays(start, 7) };
  }
  const start = new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth(),
    1,
  ).getTime();
  const end = new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth() + 1,
    1,
  ).getTime();
  return { start, end };
};

const emptyStats = (): FitnessStats => {
  const activities = {} as FitnessStats["activities"];
  for (const activity of ACTIVITIES) {
    activities[activity] = { occurrences: 0 };
  }
  return {
    minutes: 0,
    distanceKm: 0,
    durationMin: 0,
    caloriesBurned: 0,
    steps: 0,
    heartRateAvg: 0,
    heartRateMax: 0,
    averageSpeed: 0,
    averagePace: 0,
    activities,
    workouts: 0,
  };
};

export const statsForPeriod = (
  workouts: LoggedWorkout[],
  period: StatsPeriod,
  anchor: number,
): {
  stats: FitnessStats;
  workouts: LoggedWorkout[];
  startDate: number;
  endDate: number;
} => {
  const bounds = periodBounds(period, anchor);
  return {
    stats: computeStats(workouts, bounds.start, bounds.end),
    workouts: workouts.filter(
      (workout) => workout.date >= bounds.start && workout.date < bounds.end,
    ),
    startDate: bounds.start,
    endDate: bounds.end - 1,
  };
};

export const computeStats = (
  workouts: LoggedWorkout[],
  start: number,
  end: number,
): FitnessStats => {
  const inRange = workouts.filter(
    (workout) => workout.date >= start && workout.date < end,
  );
  const stats = emptyStats();
  let heartRateSum = 0;
  let heartRateCount = 0;
  let speedSum = 0;
  let speedCount = 0;
  let paceSum = 0;
  let paceCount = 0;

  for (const workout of inRange) {
    stats.workouts += 1;
    stats.durationMin += workout.durationMin;
    stats.minutes += workout.durationMin;
    stats.distanceKm += workout.distanceKm ?? 0;
    stats.caloriesBurned += workout.caloriesBurned ?? 0;
    stats.steps += workout.steps ?? 0;
    if (workout.heartRateAvg) {
      heartRateSum += workout.heartRateAvg;
      heartRateCount += 1;
    }
    if (workout.heartRateMax) {
      stats.heartRateMax = Math.max(stats.heartRateMax, workout.heartRateMax);
    }
    if (workout.averageSpeed) {
      speedSum += workout.averageSpeed;
      speedCount += 1;
    }
    if (workout.averagePace) {
      paceSum += workout.averagePace;
      paceCount += 1;
    }
    const activity = workout.activityType ?? Activity.OTHER;
    if (stats.activities[activity]) {
      stats.activities[activity].occurrences += 1;
    }
  }

  stats.heartRateAvg =
    heartRateCount > 0 ? Math.round(heartRateSum / heartRateCount) : 0;
  stats.averageSpeed = speedCount > 0 ? speedSum / speedCount : 0;
  stats.averagePace = paceCount > 0 ? paceSum / paceCount : 0;
  stats.distanceKm = Math.round(stats.distanceKm * 100) / 100;
  return stats;
};

const challengeCurrent = (
  challenge: FitnessChallenge,
  stats: FitnessStats,
  workouts: LoggedWorkout[],
): number => {
  switch (challenge.type) {
    case "steps":
      return stats.steps;
    case "caloriesBurned":
      return stats.caloriesBurned;
    case "distanceKm":
      return stats.distanceKm;
    case "durationMin":
      return stats.durationMin;
    case "runs":
      return workouts.filter((workout) => workout.activityType === Activity.RUNNING)
        .length;
    case "walks":
      return workouts.filter((workout) => workout.activityType === Activity.HIKING)
        .length;
    case "activities":
    case "workouts":
      return stats.workouts;
    default:
      return stats.workouts;
  }
};

export const deriveStatsWithChallenges = (
  challenges: FitnessChallenge[],
  loggedWorkouts: LoggedWorkout[],
  now = Date.now(),
): FitnessStatsWithChallenges => {
  const today = periodBounds("daily", now);
  const week = periodBounds("weekly", now);
  const month = periodBounds("monthly", now);
  const todayStats = computeStats(loggedWorkouts, today.start, today.end);
  const weeklyStats = computeStats(loggedWorkouts, week.start, week.end);
  const monthlyStats = computeStats(loggedWorkouts, month.start, month.end);

  const withProgress = challenges.map((challenge) => {
    const bounds = periodBounds(challenge.period, now);
    const periodWorkouts = loggedWorkouts.filter(
      (workout) => workout.date >= bounds.start && workout.date < bounds.end,
    );
    const stats = computeStats(loggedWorkouts, bounds.start, bounds.end);
    const current = challengeCurrent(challenge, stats, periodWorkouts);
    const percentage =
      challenge.targetNumber > 0
        ? Math.min(100, Math.round((current / challenge.targetNumber) * 100))
        : 0;
    return {
      ...challenge,
      current,
      percentage,
      isCompleted: current >= challenge.targetNumber,
    };
  });

  return {
    challenges: withProgress,
    todayStats,
    weeklyStats,
    monthlyStats,
  };
};

const FIXTURE_EXERCISES: FitnessPlanExercise[] = [
  {
    exerciseId: "ex_pushup",
    name: "Push-up",
    bodyParts: [BodyPart.CHEST, BodyPart.ARMS],
    targetMuscles: [Muscle.PECTORALS, Muscle.TRICEPS],
    secondaryMuscles: [Muscle.ABS],
    gifUrl: "",
    sets: 3,
    reps: [10, 10, 8],
    equipments: [Equipment.BODY_WEIGHT],
    restTime: 60,
    instructions: [
      "Keep a straight line from head to heels.",
      "Lower until your chest is just above the floor.",
    ],
  },
  {
    exerciseId: "ex_squat",
    name: "Bodyweight squat",
    bodyParts: [BodyPart.UPPER_LEGS],
    targetMuscles: [Muscle.QUADS, Muscle.GLUTES],
    secondaryMuscles: [Muscle.HAMSTRINGS],
    gifUrl: "",
    sets: 3,
    reps: [12, 12, 10],
    equipments: [Equipment.BODY_WEIGHT],
    restTime: 60,
    instructions: [
      "Sit back and down, knees tracking over the toes.",
      "Drive through the heels to stand.",
    ],
  },
  {
    exerciseId: "ex_row",
    name: "Inverted row",
    bodyParts: [BodyPart.BACK],
    targetMuscles: [Muscle.LATS, Muscle.UPPER_BACK],
    secondaryMuscles: [Muscle.BICEPS],
    gifUrl: "",
    sets: 3,
    reps: [8, 8, 8],
    equipments: [Equipment.BODY_WEIGHT],
    restTime: 75,
    instructions: [
      "Pull your chest toward the bar.",
      "Squeeze the shoulder blades at the top.",
    ],
  },
];

const FIXTURE_NUTRITION: FitnessNutritionPlan = {
  proteinsPerDay: 140,
  carbohydratesPerDay: 200,
  fatsPerDay: 60,
  caloriesPerDay: 2200,
  meals: [
    {
      name: "Breakfast",
      foods: [
        { name: "Oats", quantity: 80, unit: "g" },
        { name: "Greek yogurt", quantity: 150, unit: "g" },
      ],
    },
    {
      name: "Lunch",
      foods: [
        { name: "Chicken breast", quantity: 150, unit: "g" },
        { name: "Rice", quantity: 150, unit: "g" },
      ],
    },
    {
      name: "Dinner",
      foods: [
        { name: "Salmon", quantity: 140, unit: "g" },
        { name: "Vegetables", quantity: 200, unit: "g" },
      ],
    },
  ],
  notes: "Sample day. Adjust portions to how you feel.",
};

const formatDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const buildLocalPlan = (input: {
  goal: Goal | string;
  level?: Level | string;
  environments?: Environment[];
  sessionsPerWeek?: string;
  duration?: string;
  language?: string;
}): LocalPlanDraft => {
  const sessions = Math.min(
    6,
    Math.max(2, input.sessionsPerWeek ? parseInt(input.sessionsPerWeek, 10) || 3 : 3),
  );
  const today = new Date();
  const preferredDays = [1, 3, 5, 2, 4, 6];
  const days = new Set<number>([today.getDay()]);
  for (const day of preferredDays) {
    if (days.size >= sessions) break;
    days.add(day);
  }
  const weeklySchedules: FitnessWeekSchedule[] = [...days]
    .sort((a, b) => a - b)
    .map((dayInWeek) => ({
      dayInWeek,
      workouts: [
        {
          workoutId: `session_${dayInWeek}`,
          type: "strength" as const,
          name: "Full body session",
          durationMin: 45,
          exercisesIds: FIXTURE_EXERCISES.map((exercise) => exercise.exerciseId),
        },
      ],
    }));

  const weeks = Math.min(
    12,
    Math.max(1, input.duration ? parseInt(input.duration, 10) || 4 : 4),
  );

  return {
    planId: createId("plan"),
    name: "Local training plan",
    goal: String(input.goal),
    level: String(input.level ?? Level.INTERMEDIATE),
    environments: input.environments,
    language: input.language ?? "en",
    planDurationInWeeks: weeks,
    planStartDate: formatDateKey(today),
    sessionsPerWeek: sessions,
    nutritionPlan: FIXTURE_NUTRITION,
    weeklySchedules,
    exercises: FIXTURE_EXERCISES,
  };
};

const expandDraftToWorkouts = (
  draft: LocalPlanDraft,
): GymbroScheduleWorkout[] => {
  const start = new Date(`${draft.planStartDate}T00:00:00`);
  const workouts: GymbroScheduleWorkout[] = [];
  const now = Date.now();

  for (let week = 0; week < draft.planDurationInWeeks; week += 1) {
    for (const day of draft.weeklySchedules) {
      for (const workout of day.workouts) {
        const date = new Date(start);
        let delta = day.dayInWeek - start.getDay();
        if (delta < 0) delta += 7;
        date.setDate(start.getDate() + delta + week * 7);
        date.setHours(8, 0, 0, 0);
        workouts.push({
          _id: createId("plan_workout"),
          userId: USER_ID,
          planId: draft.planId,
          date: date.getTime(),
          type: workout.type,
          name: workout.name,
          durationMin: workout.durationMin,
          targetKm: workout.targetKm,
          exercisesIds: workout.exercisesIds.map((exerciseId) => ({
            exerciseId,
            isCompleted: false,
          })),
          notes: workout.notes,
          completed: false,
          createdAt: now,
          updatedAt: now,
        });
      }
    }
  }

  return workouts;
};

const draftToPlan = (draft: LocalPlanDraft): GymbroPlan => {
  const now = Date.now();
  return {
    _id: draft.planId,
    userId: USER_ID,
    name: draft.name,
    goal: draft.goal,
    level: draft.level,
    environments: draft.environments,
    language: draft.language,
    planDurationInWeeks: draft.planDurationInWeeks,
    planStartDate: draft.planStartDate,
    sessionsPerWeek: draft.sessionsPerWeek,
    nutritionPlan: draft.nutritionPlan,
    exercises: draft.exercises,
    createdAt: now,
    updatedAt: now,
  };
};

const seedLoggedWorkouts = (): LoggedWorkout[] => {
  const today = startOfLocalDay(new Date());
  const yesterday = addDays(today, -1);
  const now = Date.now();
  return [
    {
      _id: createId("workout"),
      _creationTime: now,
      userId: USER_ID,
      date: today + 7 * 60 * 60 * 1000,
      activityType: Activity.STRENGTH,
      environment: Environment.HOME,
      equipments: Equipment.BODY_WEIGHT,
      durationMin: 40,
      caloriesBurned: 280,
      steps: 4200,
      notes: "Morning strength session",
      createdAt: now,
    },
    {
      _id: createId("workout"),
      _creationTime: now,
      userId: USER_ID,
      date: yesterday + 18 * 60 * 60 * 1000,
      activityType: Activity.RUNNING,
      environment: Environment.OUTDOOR,
      durationMin: 30,
      distanceKm: 5,
      caloriesBurned: 320,
      steps: 6500,
      averagePace: 6,
      createdAt: now,
    },
  ];
};

const seedDemoData = (): Pick<
  FitnessState,
  "plans" | "planWorkouts" | "loggedWorkouts" | "challenges"
> => {
  const draft = buildLocalPlan({
    goal: Goal.MUSCLE_GAIN_STRENGTH,
    level: Level.INTERMEDIATE,
    environments: [Environment.HOME],
    sessionsPerWeek: "3",
    duration: "4",
  });
  const now = Date.now();
  return {
    plans: [draftToPlan(draft)],
    planWorkouts: expandDraftToWorkouts(draft),
    loggedWorkouts: seedLoggedWorkouts(),
    challenges: [
      {
        _id: createId("challenge"),
        userId: USER_ID,
        period: "weekly",
        type: "workouts",
        targetNumber: 4,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
};

export const useFitnessStore = create<FitnessState>((set, get) => ({
  profile: null,
  plans: [],
  planWorkouts: [],
  loggedWorkouts: [],
  challenges: [],

  upsertProfile: (input) => {
    const existing = get().profile;
    const now = Date.now();
    const profile: FitnessUserProfile = {
      _id: existing?._id ?? createId("profile"),
      userId: USER_ID,
      ...input,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    const shouldSeed = get().plans.length === 0;
    const seeded = shouldSeed ? seedDemoData() : {};
    set({ profile, ...seeded });
    console.log("Profile saved", {
      profileId: profile._id,
      seeded: shouldSeed,
    });
    return profile._id;
  },

  createWorkout: (workout) => {
    const id = createId("workout");
    const now = Date.now();
    const logged: LoggedWorkout = {
      ...workout,
      _id: id,
      _creationTime: now,
      userId: USER_ID,
      createdAt: workout.date ? now : now,
      updatedAt: now,
    };
    set((state) => ({ loggedWorkouts: [logged, ...state.loggedWorkouts] }));
    console.log("Workout created successfully with ID:", id);
    return id;
  },

  createChallenge: (input) => {
    const id = createId("challenge");
    const now = Date.now();
    const challenge: FitnessChallenge = {
      _id: id,
      userId: USER_ID,
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({ challenges: [challenge, ...state.challenges] }));
    console.log("Challenge created", id);
    return id;
  },

  updateChallenge: (id, input) => {
    set((state) => ({
      challenges: state.challenges.map((challenge) =>
        challenge._id === id
          ? { ...challenge, ...input, updatedAt: Date.now() }
          : challenge,
      ),
    }));
    console.log("Challenge updated", id);
  },

  deleteChallenge: (id) => {
    set((state) => ({
      challenges: state.challenges.filter((challenge) => challenge._id !== id),
    }));
    console.log("Challenge deleted", id);
  },

  deletePlan: (planId) => {
    set((state) => ({
      plans: state.plans.filter((plan) => plan._id !== planId),
      planWorkouts: state.planWorkouts.filter(
        (workout) => workout.planId !== planId,
      ),
    }));
    console.log("Plan deleted", planId);
  },

  setExerciseCompleted: async (planWorkoutId, exerciseId, isCompleted) => {
    const previous = get().planWorkouts;
    console.log("Updating exercise completion", {
      planWorkoutId,
      exerciseId,
      isCompleted,
    });
    set({
      planWorkouts: previous.map((workout) => {
        if (workout._id !== planWorkoutId) return workout;
        const exercisesIds = workout.exercisesIds.map((exercise) =>
          exercise.exerciseId === exerciseId
            ? { ...exercise, isCompleted }
            : exercise,
        );
        const completed =
          exercisesIds.length > 0 &&
          exercisesIds.every((exercise) => exercise.isCompleted);
        return { ...workout, exercisesIds, completed, updatedAt: Date.now() };
      }),
    });
    await patchWorkout(
      `/plan-workouts/${planWorkoutId}/exercises/${encodeURIComponent(exerciseId)}`,
      { isCompleted },
      previous,
      (detail) => {
        useFitnessStore.setState({
          planWorkouts: useFitnessStore
            .getState()
            .planWorkouts.map((workout) =>
              workout._id === detail.id
                ? mapWorkoutDetail(workout, detail)
                : workout,
            ),
        });
      },
    );
  },

  setWorkoutCompleted: async (planWorkoutId, completed) => {
    const previous = get().planWorkouts;
    console.log("Updating workout completion", { planWorkoutId, completed });
    set({
      planWorkouts: previous.map((workout) =>
        workout._id === planWorkoutId
          ? { ...workout, completed, updatedAt: Date.now() }
          : workout,
      ),
    });
    await patchWorkout(
      `/plan-workouts/${planWorkoutId}/complete`,
      { completed },
      previous,
      (detail) => {
        useFitnessStore.setState({
          planWorkouts: useFitnessStore
            .getState()
            .planWorkouts.map((workout) =>
              workout._id === detail.id
                ? mapWorkoutDetail(workout, detail)
                : workout,
            ),
        });
      },
    );
  },
    moveWorkout: async (planWorkoutId, date) => {
    const previous = get().planWorkouts;
    console.log("Moving workout", { planWorkoutId, date });
    await patchWorkout(
      `/plan-workouts/${planWorkoutId}/date`,
      { date },
      previous,
      (detail) => {
        useFitnessStore.setState({
          planWorkouts: useFitnessStore
            .getState()
            .planWorkouts.map((workout) =>
              workout._id === detail.id
                ? mapWorkoutDetail(workout, detail)
                : workout,
            ),
        });
      },
    );
  },
  togglePlanWorkoutExercise: (planWorkoutId, exerciseId) => {
    set((state) => ({
      planWorkouts: state.planWorkouts.map((workout) => {
        if (workout._id !== planWorkoutId) return workout;
        const exercisesIds = workout.exercisesIds.map((exercise) =>
          exercise.exerciseId === exerciseId
            ? { ...exercise, isCompleted: !exercise.isCompleted }
            : exercise,
        );
        const completed =
          exercisesIds.length > 0 &&
          exercisesIds.every((exercise) => exercise.isCompleted);
        return {
          ...workout,
          exercisesIds,
          completed,
          updatedAt: Date.now(),
        };
      }),
    }));
    console.log("Toggled exercise", { planWorkoutId, exerciseId });
  },

  commitGeneratedPlan: (draft) => {
    if (get().plans.some((plan) => plan._id === draft.planId)) {
      console.log("Plan already saved", draft.planId);
      return;
    }
    const plan = draftToPlan(draft);
    const workouts = expandDraftToWorkouts(draft);
    set((state) => ({
      plans: [plan, ...state.plans],
      planWorkouts: [...workouts, ...state.planWorkouts],
    }));
    console.log("Local plan saved", { planId: plan._id, name: plan.name });
  },

  saveExpandedPlan: (plan, workouts) => {
    if (get().plans.some((existing) => existing._id === plan._id)) {
      console.log("Plan already saved", plan._id);
      return;
    }
    set((state) => ({
      plans: [plan, ...state.plans],
      planWorkouts: [...workouts, ...state.planWorkouts],
    }));
    console.log("Plan saved", { planId: plan._id, name: plan.name });
  },

  replacePlans: (plans, workouts) => {
    set({ plans, planWorkouts: workouts });
    console.log("Plans replaced", plans.length);
  },
}));

export const useProfileQuery = ():
  | { profile: FitnessUserProfile | null; found: boolean }
  | undefined => {
  const profile = useFitnessStore((state) => state.profile);
  return { profile, found: profile !== null };
};
