/**
 * Hard-coded week used until plan generation exists.
 * Task 8 replaces this function. No network calls.
 */
import { Goal } from "@gymbro/models";
import { weeklyPlanSchema, type WeeklyPlan } from "./schemas";

type ExerciseDraft = {
  name: string;
  sets: number | null;
  reps: number[] | null;
  notes: string | null;
};

type SessionDraft = {
  name: string;
  durationMin: number;
  exercises: ExerciseDraft[];
};

const PLAN_NAMES: Record<Goal, string> = {
  [Goal.FAT_LOSS_CARDIO]: "Cardio base",
  [Goal.MUSCLE_GAIN_STRENGTH]: "Strength block",
  [Goal.FAT_LOSS_HIIT]: "Conditioning strength",
  [Goal.GENERAL_FITNESS]: "General fitness",
};

const CARDIO: SessionDraft[] = [
  {
    name: "Zone 2 walk",
    durationMin: 40,
    exercises: [
      {
        name: "Brisk walk",
        sets: null,
        reps: null,
        notes: "40 min brisk walk at a conversational pace",
      },
    ],
  },
  {
    name: "Easy cycle",
    durationMin: 35,
    exercises: [
      {
        name: "Easy cycle",
        sets: null,
        reps: null,
        notes: "35 min easy cycle, stay in zone 2",
      },
    ],
  },
  {
    name: "Steady jog",
    durationMin: 30,
    exercises: [
      {
        name: "Steady jog",
        sets: null,
        reps: null,
        notes: "30 min steady jog, finish with a 5 min walk",
      },
    ],
  },
  {
    name: "Incline walk",
    durationMin: 30,
    exercises: [
      {
        name: "Incline walk",
        sets: null,
        reps: null,
        notes: "30 min incline walk at a moderate effort",
      },
    ],
  },
  {
    name: "Recovery spin",
    durationMin: 25,
    exercises: [
      {
        name: "Recovery spin",
        sets: null,
        reps: null,
        notes: "25 min easy spin, nasal breathing only",
      },
    ],
  },
  {
    name: "Long walk",
    durationMin: 50,
    exercises: [
      {
        name: "Long walk",
        sets: null,
        reps: null,
        notes: "50 min long walk on a flat route",
      },
    ],
  },
  {
    name: "Walk jog",
    durationMin: 30,
    exercises: [
      {
        name: "Walk jog intervals",
        sets: null,
        reps: null,
        notes: "6 rounds of 2 min jog and 2 min walk",
      },
    ],
  },
];

const STRENGTH: Record<
  Exclude<Goal, Goal.FAT_LOSS_CARDIO>,
  SessionDraft[]
> = {
  [Goal.MUSCLE_GAIN_STRENGTH]: [
    {
      name: "Squat",
      durationMin: 50,
      exercises: [
        { name: "Goblet Squat", sets: 4, reps: [8, 8, 6, 6], notes: null },
        { name: "Romanian Deadlift", sets: 3, reps: [8, 8, 8], notes: null },
      ],
    },
    {
      name: "Push",
      durationMin: 45,
      exercises: [
        { name: "Push-Up", sets: 3, reps: [12, 10, 8], notes: null },
        { name: "Dumbbell Bench Press", sets: 4, reps: [8, 8, 6, 6], notes: null },
      ],
    },
    {
      name: "Pull",
      durationMin: 45,
      exercises: [
        { name: "Bent-Over Row", sets: 4, reps: [8, 8, 8, 6], notes: null },
        { name: "Dumbbell Curl", sets: 3, reps: [10, 10, 8], notes: null },
      ],
    },
    {
      name: "Hinge",
      durationMin: 50,
      exercises: [
        { name: "Hip Thrust", sets: 4, reps: [10, 8, 8, 6], notes: null },
        { name: "Back Extension", sets: 3, reps: [12, 12, 10], notes: null },
      ],
    },
    {
      name: "Upper",
      durationMin: 45,
      exercises: [
        { name: "Overhead Press", sets: 3, reps: [8, 8, 6], notes: null },
        { name: "Lat Pulldown", sets: 3, reps: [10, 10, 8], notes: null },
      ],
    },
    {
      name: "Lower",
      durationMin: 45,
      exercises: [
        { name: "Walking Lunge", sets: 3, reps: [10, 10, 8], notes: null },
        { name: "Calf Raise", sets: 3, reps: [15, 12, 12], notes: null },
      ],
    },
    {
      name: "Full body",
      durationMin: 55,
      exercises: [
        { name: "Front Squat", sets: 3, reps: [8, 6, 6], notes: null },
        { name: "Push-Up", sets: 3, reps: [12, 10, 8], notes: null },
        { name: "Bent-Over Row", sets: 3, reps: [10, 8, 8], notes: null },
      ],
    },
  ],
  [Goal.FAT_LOSS_HIIT]: [
    {
      name: "Circuit A",
      durationMin: 35,
      exercises: [
        { name: "Squat", sets: 4, reps: [12, 12, 10, 10], notes: null },
        { name: "Push-Up", sets: 4, reps: [10, 10, 8, 8], notes: null },
      ],
    },
    {
      name: "Circuit B",
      durationMin: 35,
      exercises: [
        { name: "Reverse Lunge", sets: 3, reps: [12, 10, 10], notes: null },
        { name: "Bent-Over Row", sets: 3, reps: [12, 10, 10], notes: null },
      ],
    },
    {
      name: "Circuit C",
      durationMin: 30,
      exercises: [
        { name: "Glute Bridge", sets: 3, reps: [15, 12, 12], notes: null },
        { name: "Plank Shoulder Tap", sets: 3, reps: [12, 12, 10], notes: null },
      ],
    },
    {
      name: "Circuit D",
      durationMin: 35,
      exercises: [
        { name: "Step-Up", sets: 3, reps: [10, 10, 8], notes: null },
        { name: "Dumbbell Curl", sets: 3, reps: [12, 10, 10], notes: null },
      ],
    },
    {
      name: "Circuit E",
      durationMin: 30,
      exercises: [
        { name: "Jump Squat", sets: 4, reps: [8, 8, 6, 6], notes: null },
        { name: "Mountain Climber", sets: 3, reps: [20, 16, 16], notes: null },
      ],
    },
    {
      name: "Circuit F",
      durationMin: 35,
      exercises: [
        { name: "Hip Thrust", sets: 3, reps: [12, 10, 10], notes: null },
        { name: "Overhead Press", sets: 3, reps: [10, 8, 8], notes: null },
      ],
    },
    {
      name: "Circuit G",
      durationMin: 40,
      exercises: [
        { name: "Goblet Squat", sets: 3, reps: [12, 10, 8], notes: null },
        { name: "Push-Up", sets: 3, reps: [12, 10, 8], notes: null },
        { name: "Bent-Over Row", sets: 3, reps: [12, 10, 8], notes: null },
      ],
    },
  ],
  [Goal.GENERAL_FITNESS]: [
    {
      name: "Full body A",
      durationMin: 40,
      exercises: [
        { name: "Goblet Squat", sets: 3, reps: [10, 10, 8], notes: null },
        { name: "Push-Up", sets: 3, reps: [10, 8, 8], notes: null },
      ],
    },
    {
      name: "Full body B",
      durationMin: 40,
      exercises: [
        { name: "Romanian Deadlift", sets: 3, reps: [10, 8, 8], notes: null },
        { name: "Bent-Over Row", sets: 3, reps: [10, 10, 8], notes: null },
      ],
    },
    {
      name: "Full body C",
      durationMin: 35,
      exercises: [
        { name: "Walking Lunge", sets: 3, reps: [10, 8, 8], notes: null },
        { name: "Overhead Press", sets: 3, reps: [8, 8, 6], notes: null },
      ],
    },
    {
      name: "Full body D",
      durationMin: 40,
      exercises: [
        { name: "Hip Thrust", sets: 3, reps: [12, 10, 8], notes: null },
        { name: "Lat Pulldown", sets: 3, reps: [10, 10, 8], notes: null },
      ],
    },
    {
      name: "Full body E",
      durationMin: 35,
      exercises: [
        { name: "Step-Up", sets: 3, reps: [10, 8, 8], notes: null },
        { name: "Dumbbell Curl", sets: 3, reps: [12, 10, 8], notes: null },
      ],
    },
    {
      name: "Full body F",
      durationMin: 40,
      exercises: [
        { name: "Back Extension", sets: 3, reps: [12, 10, 10], notes: null },
        { name: "Push-Up", sets: 3, reps: [12, 10, 8], notes: null },
      ],
    },
    {
      name: "Full body G",
      durationMin: 45,
      exercises: [
        { name: "Goblet Squat", sets: 3, reps: [10, 8, 8], notes: null },
        { name: "Push-Up", sets: 3, reps: [10, 8, 8], notes: null },
        { name: "Bent-Over Row", sets: 3, reps: [10, 8, 8], notes: null },
      ],
    },
  ],
};

function sessionDays(count: number): number[] {
  const days: number[] = [];
  for (let index = 0; index < count; index++) {
    days.push(Math.floor((index * 7) / count) + 1);
  }
  return days;
}

export function fakeWeek(input: {
  goal: Goal;
  sessionsPerWeek: number;
}): WeeklyPlan {
  const catalog =
    input.goal === Goal.FAT_LOSS_CARDIO ? CARDIO : STRENGTH[input.goal];
  const type = input.goal === Goal.FAT_LOSS_CARDIO ? "cardio" : "strength";
  const weekly = {
    name: PLAN_NAMES[input.goal],
    sessions: sessionDays(input.sessionsPerWeek).map((day, index) => {
      const draft = catalog[index];
      if (!draft) {
        throw new Error(`no session template for index ${index}`);
      }
      return {
        day,
        type,
        name: draft.name,
        durationMin: draft.durationMin,
        exercises: draft.exercises,
      };
    }),
  };

  const parsed = weeklyPlanSchema.parse(weekly);
  if (parsed.sessions.length !== input.sessionsPerWeek) {
    throw new Error(
      `fake week has ${parsed.sessions.length} sessions, expected ${input.sessionsPerWeek}`,
    );
  }
  return parsed;
}
