import { create } from "zustand";
import { ACTIVITIES, Activity } from "@/lib/config/fitness";
import type {
  GymbroPlan,
  GymbroScheduleWorkout,
  FitnessStats,
  FitnessStatsWithChallenges,
  FitnessUserProfile,
  PlanGeneratorAgentResult,
} from "@/lib/types/fitness";
import type { WorkoutFormData } from "./types/workout";
import { api } from "./api";
import { useObjectivesStore } from "./objectives-store";
import {
  mapServerPlan,
  mapWorkoutDetail,
  type ServerPlan,
  type ServerWorkoutDetail,
} from "./mapServerPlan";
import { showErrorToast } from "./toast";
import type { UserAnthropometrics } from "../utils/computeDerivedWorkoutMetrics";
import { creditWorkout } from "../utils/planExerciseMetrics";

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

export type RegeneratePlanBody = {
  durationInWeeks: number;
  goal?: string;
  level?: string;
  startDate: string;
};

export type LocalPlanDraft = PlanGeneratorAgentResult & { planId: string };

type FitnessState = {
  profile: FitnessUserProfile | null;
  plans: GymbroPlan[];
  planWorkouts: GymbroScheduleWorkout[];
  loggedWorkouts: LoggedWorkout[];
  upsertProfile: (input: ProfileInput) => string;
  createWorkout: (workout: WorkoutFormData) => string;
  deletePlan: (planId: string) => Promise<void>;
  regeneratePlan: (planId: string, body: RegeneratePlanBody) => Promise<GymbroPlan>;
  togglePlanWorkoutExercise: (planWorkoutId: string, exerciseId: string) => void;
  setExerciseCompleted: (
    planWorkoutId: string,
    exerciseId: string,
    isCompleted: boolean,
  ) => Promise<void>;
  setWorkoutCompleted: (planWorkoutId: string, completed: boolean) => Promise<void>;
  moveWorkout: (planWorkoutId: string, date: string) => Promise<void>;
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

const addCredit = (stats: FitnessStats, credit: FitnessStats): void => {
  stats.minutes += credit.minutes;
  stats.durationMin += credit.durationMin;
  stats.caloriesBurned += credit.caloriesBurned;
  stats.distanceKm += credit.distanceKm;
  stats.steps += credit.steps;
  stats.workouts += credit.workouts;
};

export const creditPlanWorkout = (
  workout: GymbroScheduleWorkout,
  anthropo?: UserAnthropometrics,
): FitnessStats => {
  const stats = emptyStats();
  if (workout.exercisesIds.length === 0) {
    console.error("Plan workout has no exercises, credit skipped", {
      workoutId: workout._id,
    });
    return stats;
  }

  const credit = creditWorkout(
    {
      type: workout.type,
      durationMin: workout.durationMin,
      completed: workout.completed === true,
      targetKm: workout.targetKm,
      exercises: workout.exercisesIds.map((exercise) => ({
        exerciseId: exercise.exerciseId,
        isCompleted: exercise.isCompleted === true,
      })),
    },
    anthropo,
  );

  stats.minutes = credit.durationMin;
  stats.durationMin = credit.durationMin;
  stats.caloriesBurned = credit.caloriesBurned;
  stats.distanceKm = credit.distanceKm;
  stats.steps = credit.steps;
  stats.workouts = credit.workouts;

  if (credit.exercises > 0) {
    console.log("Credited plan workout", {
      workoutId: workout._id,
      credited: credit.exercises,
      total: workout.exercisesIds.length,
      durationMin: stats.durationMin,
      caloriesBurned: stats.caloriesBurned,
      distanceKm: credit.distanceKm,
      steps: stats.steps,
      workouts: stats.workouts,
    });
  }
  return stats;
};

const statsForBounds = (
  loggedWorkouts: LoggedWorkout[],
  planWorkouts: GymbroScheduleWorkout[],
  start: number,
  end: number,
  anthropo: UserAnthropometrics | undefined,
  creditCache: Map<string, FitnessStats>,
): FitnessStats => {
  const stats = computeStats(loggedWorkouts, start, end);
  for (const workout of planWorkouts) {
    if (workout.date < start || workout.date >= end) continue;
    let credit = creditCache.get(workout._id);
    if (!credit) {
      credit = creditPlanWorkout(workout, anthropo);
      creditCache.set(workout._id, credit);
    }
    addCredit(stats, credit);
  }
  stats.distanceKm = Math.round(stats.distanceKm * 100) / 100;
  return stats;
};

function planActivity(type: string): Activity {
  if (type === Activity.STRENGTH) return Activity.STRENGTH;
  if (type === Activity.HIIT) return Activity.HIIT;
  return Activity.OTHER;
}

function planWorkoutToLogged(
  workout: GymbroScheduleWorkout,
  credit: FitnessStats,
): LoggedWorkout {
  return {
    _id: workout._id,
    _creationTime: workout.createdAt,
    userId: workout.userId,
    createdAt: workout.createdAt,
    updatedAt: workout.updatedAt,
    date: workout.date,
    durationMin: credit.durationMin,
    caloriesBurned: credit.caloriesBurned,
    distanceKm: credit.distanceKm,
    steps: credit.steps,
    notes: workout.name,
    activityType: planActivity(workout.type),
  };
}

export const statsForPeriodWithPlans = (
  loggedWorkouts: LoggedWorkout[],
  planWorkouts: GymbroScheduleWorkout[],
  period: StatsPeriod,
  anchor: number,
  anthropo?: UserAnthropometrics,
): {
  stats: FitnessStats;
  workouts: LoggedWorkout[];
  startDate: number;
  endDate: number;
} => {
  const bounds = periodBounds(period, anchor);
  const creditCache = new Map<string, FitnessStats>();
  const stats = statsForBounds(
    loggedWorkouts,
    planWorkouts,
    bounds.start,
    bounds.end,
    anthropo,
    creditCache,
  );

  const listed = loggedWorkouts.filter(
    (workout) => workout.date >= bounds.start && workout.date < bounds.end,
  );
  let planCredited = 0;

  for (const workout of planWorkouts) {
    if (workout.date < bounds.start || workout.date >= bounds.end) continue;
    const credit = creditCache.get(workout._id);
    if (!credit || (credit.workouts !== 1 && credit.durationMin <= 0)) continue;
    planCredited += 1;
    if (credit.workouts === 1 && stats.activities[planActivity(workout.type)]) {
      stats.activities[planActivity(workout.type)].occurrences += 1;
    }
    listed.push(planWorkoutToLogged(workout, credit));
  }

  listed.sort((a, b) => b.date - a.date);
  console.log("Stats period computed", {
    period,
    workouts: listed.length,
    planCredited,
  });

  return {
    stats,
    workouts: listed,
    startDate: bounds.start,
    endDate: bounds.end - 1,
  };
};

export const deriveStatsWithChallenges = (
  loggedWorkouts: LoggedWorkout[],
  planWorkouts: GymbroScheduleWorkout[] = [],
  anthropo?: UserAnthropometrics,
  now = Date.now(),
): FitnessStatsWithChallenges => {
  const today = periodBounds("daily", now);
  const week = periodBounds("weekly", now);
  const month = periodBounds("monthly", now);
  const creditCache = new Map<string, FitnessStats>();
  const todayStats = statsForBounds(
    loggedWorkouts,
    planWorkouts,
    today.start,
    today.end,
    anthropo,
    creditCache,
  );
  const weeklyStats = statsForBounds(
    loggedWorkouts,
    planWorkouts,
    week.start,
    week.end,
    anthropo,
    creditCache,
  );
  const monthlyStats = statsForBounds(
    loggedWorkouts,
    planWorkouts,
    month.start,
    month.end,
    anthropo,
    creditCache,
  );

  return {
    todayStats,
    weeklyStats,
    monthlyStats,
  };
};

export const useFitnessStore = create<FitnessState>((set, get) => ({
  profile: null,
  plans: [],
  planWorkouts: [],
  loggedWorkouts: [],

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
    set({ profile });
    console.log("Profile saved", { profileId: profile._id });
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

  deletePlan: async (planId) => {
    console.log("Deleting plan", planId);
    try {
      await api(`/plans/${planId}`, { method: "DELETE" });
    } catch (error) {
      console.error("Failed to delete plan", planId, error);
      throw error;
    }
    set((state) => ({
      plans: state.plans.filter((plan) => plan._id !== planId),
      planWorkouts: state.planWorkouts.filter(
        (workout) => workout.planId !== planId,
      ),
    }));
    console.log("Plan deleted", planId);
  },

  regeneratePlan: async (planId, body) => {
    console.log("Regenerating plan", { planId, ...body });
    let created: ReturnType<typeof mapServerPlan>;
    try {
      const data = await api<ServerPlan>(`/plans/${planId}/regenerate`, {
        method: "POST",
        body,
      });
      created = mapServerPlan(data);
    } catch (error) {
      console.error("Failed to regenerate plan", planId, error);
      throw error;
    }
    console.log("Plan regenerated", {
      oldPlanId: planId,
      newPlanId: created.plan._id,
      workouts: created.workouts.length,
    });

    let previous: ReturnType<typeof mapServerPlan> | null = null;
    try {
      previous = mapServerPlan(await api<ServerPlan>(`/plans/${planId}`));
    } catch (error) {
      console.error("Failed to reload replaced plan, trimming locally", planId, error);
    }

    const startMs = Date.parse(`${body.startDate}T00:00:00Z`);
    set((state) => {
      const otherWorkouts = state.planWorkouts.filter(
        (workout) => workout.planId !== planId,
      );
      const oldWorkouts = previous
        ? previous.workouts
        : state.planWorkouts.filter(
            (workout) =>
              workout.planId === planId &&
              (workout.date < startMs ||
                workout.completed ||
                workout.exercisesIds.some((exercise) => exercise.isCompleted)),
          );
      return {
        plans: [
          created.plan,
          ...state.plans.map((plan) =>
            plan._id !== planId
              ? plan
              : (previous?.plan ?? { ...plan, status: "replaced" as const }),
          ),
        ],
        planWorkouts: [...created.workouts, ...oldWorkouts, ...otherWorkouts],
      };
    });
    return created.plan;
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
    void useObjectivesStore.getState().load({ silent: true });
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
    void useObjectivesStore.getState().load({ silent: true });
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
