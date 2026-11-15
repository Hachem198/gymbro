# Gymbro: MVP schema (Express + PostgreSQL)

Simplified from the production Convex model, rebuilt as a normal relational schema.

What changed from the Convex version:

- **Postgres tables with real foreign keys** instead of Convex documents and `Id<table>`.
- **Embedded arrays became join tables** (`plan_workout_exercises`, `logged_workout_exercises`). This is the usual relational way and lets you query "all workouts containing exercise X".
- **Auth is ours:** a `users` table with a bcrypt hash, and JWT issued by Express. No Clerk.
- **No timezone, language, notifications, device sync, nutrition, or challenges** in v1.
- **Real types:** `DATE` for days, `TIMESTAMPTZ` for created and updated times, `CHECK` constraints for enums.

## Diagram

```mermaid
erDiagram
  users ||--o| profiles : has
  users ||--o{ plans : owns
  users ||--o{ logged_workouts : logs
  plans ||--o{ plan_workouts : schedules
  plan_workouts ||--o{ plan_workout_exercises : contains
  logged_workouts ||--o{ logged_workout_exercises : contains
  exercises ||--o{ plan_workout_exercises : "used in"
  exercises ||--o{ logged_workout_exercises : "used in"
  plans |o--o{ logged_workouts : "optional plan_id"

  users {
    int id PK
    text email UK
    text password_hash
    text name
    timestamptz created_at
  }
  profiles {
    int id PK
    int user_id FK,UK
    text gender
    text level
    int height_cm
    numeric weight_kg
    int year_of_birth
    text goal
    timestamptz created_at
    timestamptz updated_at
  }
  exercises {
    text id PK
    text name
    text gif_url
    text body_part
    text equipment
    text_array target_muscles
    text_array instructions
  }
  plans {
    int id PK
    int user_id FK
    text name
    text goal
    text level
    int duration_in_weeks
    date start_date
    int sessions_per_week
    timestamptz created_at
  }
  plan_workouts {
    int id PK
    int plan_id FK
    date date
    text type
    text name
    int duration_min
    boolean completed
  }
  plan_workout_exercises {
    int id PK
    int plan_workout_id FK
    text exercise_id FK
    int position
    int sets
    int_array reps
    boolean is_completed
  }
  logged_workouts {
    int id PK
    int user_id FK
    int plan_id FK
    date date
    text activity_type
    int duration_min
    numeric distance_km
    int calories_burned
    text notes
    timestamptz created_at
  }
  logged_workout_exercises {
    int id PK
    int logged_workout_id FK
    text exercise_id FK
    int position
    int sets
    int_array reps
  }
```

## SQL

Run this as your first migration (or translate it to Prisma, Drizzle, or Knex).

```sql
-- Users (replaces Clerk)
CREATE TABLE users (
  id            INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name          TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- One profile per user (UNIQUE on user_id enforces it)
CREATE TABLE profiles (
  id            INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id       INT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  gender        TEXT NOT NULL CHECK (gender IN ('male', 'female')),
  level         TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  height_cm     INT  NOT NULL CHECK (height_cm > 0),
  weight_kg     NUMERIC(5,2) NOT NULL CHECK (weight_kg > 0),
  year_of_birth INT  NOT NULL,
  goal          TEXT NOT NULL CHECK (goal IN (
                  'FAT_LOSS_CARDIO', 'MUSCLE_GAIN_STRENGTH',
                  'FAT_LOSS_HIIT', 'GENERAL_FITNESS')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Global exercise catalog (seeded once, no user_id)
-- id is the ExerciseDB id, so other tables can reference it directly
CREATE TABLE exercises (
  id              TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  gif_url         TEXT NOT NULL,
  body_part       TEXT NOT NULL,
  equipment       TEXT NOT NULL,
  target_muscles  TEXT[] NOT NULL DEFAULT '{}',
  instructions    TEXT[] NOT NULL DEFAULT '{}'
);

-- Plan header only
CREATE TABLE plans (
  id                INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id           INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name              TEXT NOT NULL,
  goal              TEXT NOT NULL,
  level             TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  duration_in_weeks INT  NOT NULL CHECK (duration_in_weeks > 0),
  start_date        DATE NOT NULL,
  sessions_per_week INT  NOT NULL CHECK (sessions_per_week BETWEEN 1 AND 7),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX plans_user_id_idx ON plans(user_id);

-- One row per scheduled session
CREATE TABLE plan_workouts (
  id           INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  plan_id      INT  NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  date         DATE NOT NULL,
  type         TEXT NOT NULL CHECK (type IN ('strength', 'cardio')),
  name         TEXT NOT NULL,
  duration_min INT  NOT NULL CHECK (duration_min > 0),
  completed    BOOLEAN NOT NULL DEFAULT false
);
CREATE INDEX plan_workouts_plan_date_idx ON plan_workouts(plan_id, date);

-- Exercises prescribed inside a scheduled session
CREATE TABLE plan_workout_exercises (
  id              INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  plan_workout_id INT  NOT NULL REFERENCES plan_workouts(id) ON DELETE CASCADE,
  exercise_id     TEXT NOT NULL REFERENCES exercises(id),
  position        INT  NOT NULL DEFAULT 0,
  sets            INT,
  reps            INT[],              -- one number per set, e.g. {12,10,8}
  is_completed    BOOLEAN NOT NULL DEFAULT false
);
CREATE INDEX pwe_plan_workout_idx ON plan_workout_exercises(plan_workout_id);

-- What the user actually did
CREATE TABLE logged_workouts (
  id              INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id         INT  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id         INT  REFERENCES plans(id) ON DELETE SET NULL,
  date            DATE NOT NULL,
  activity_type   TEXT NOT NULL CHECK (activity_type IN (
                    'running', 'cycling', 'swimming', 'hiking',
                    'yoga', 'hiit', 'strength', 'mobility', 'pilates', 'other')),
  duration_min    INT  NOT NULL CHECK (duration_min > 0),
  distance_km     NUMERIC(6,2),
  calories_burned INT,
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX logged_workouts_user_date_idx ON logged_workouts(user_id, date);

CREATE TABLE logged_workout_exercises (
  id                INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  logged_workout_id INT  NOT NULL REFERENCES logged_workouts(id) ON DELETE CASCADE,
  exercise_id       TEXT NOT NULL REFERENCES exercises(id),
  position          INT  NOT NULL DEFAULT 0,
  sets              INT,
  reps              INT[]
);
CREATE INDEX lwe_logged_workout_idx ON logged_workout_exercises(logged_workout_id);
```

## Notes on the design

- **Cascades do the cleanup.** Deleting a plan deletes its `plan_workouts` and their exercises. Deleting a user deletes everything they own. Logged workouts survive a deleted plan (`plan_id` becomes `NULL`), same as before.
- **`plan_workouts` has no `user_id`.** Reach the owner with a join through `plans`. Always check ownership in the Express handler (`plans.user_id = req.user.id`) before reading or changing a workout.
- **`reps` is `INT[]`.** Postgres arrays are fine here and `pg` maps them to JS arrays. If you use an ORM that dislikes arrays, use `JSONB` instead.
- **Enums are `CHECK` constraints,** which are easier to change than `CREATE TYPE` enums. Mirror the same lists in one shared constants file in Express so validation and the DB agree.
- **Muscles and equipment are free text** from the catalog, not enums.

## Who writes what

```mermaid
flowchart TD
  register["POST /auth/register, /auth/login"] --> users["users"]
  onboarding["PUT /profile"] --> profiles["profiles"]
  generate["POST /plans"] --> plans["plans"]
  generate --> planWorkouts["plan_workouts"]
  generate --> pwe["plan_workout_exercises"]
  toggle["PATCH /plan-workouts/:id/exercises/:exId"] --> pwe
  complete["PATCH /plan-workouts/:id/complete"] --> planWorkouts
  log["POST /logged-workouts"] --> logged["logged_workouts"]
  log --> lwe["logged_workout_exercises"]
  seed["seed script"] --> exercises["exercises"]
  del["DELETE /plans/:id"] --> plans
```

- `POST /plans` should run in **one transaction**: insert the plan, then all `plan_workouts`, then all `plan_workout_exercises`. If anything fails, roll it all back.
- Plan generation can start as a simple template (pick exercises by goal and level). Swap in an LLM later if you want.
- Completing a plan workout only flips `completed`. To record real stats, the client also calls `POST /logged-workouts`, or the endpoint does both in one transaction.

## Auth (replacing Clerk)

1. `POST /auth/register`: hash the password with `bcrypt`, insert into `users`.
2. `POST /auth/login`: compare the hash, return a signed JWT containing `{ sub: user.id }`.
3. Auth middleware: verify the JWT and set `req.user.id`. Every query filters by this id, never by a `userId` sent from the client.

## Endpoint sketch

| method | path | purpose |
| --- | --- | --- |
| POST | `/auth/register`, `/auth/login` | auth |
| GET, PUT | `/profile` | read and upsert profile |
| GET | `/exercises` | catalog with search and filter |
| GET, POST | `/plans` | list and create (with generated workouts) |
| GET, DELETE | `/plans/:id` | one plan with its workouts, or delete |
| PATCH | `/plan-workouts/:id/complete` | mark a session done |
| PATCH | `/plan-workouts/:id/exercises/:exerciseId` | toggle an exercise done |
| GET, POST | `/logged-workouts` | history and log a workout |

## JSON

Columns stay snake_case. HTTP bodies are camelCase.

`PUT /profile`

```json
{
  "gender": "male",
  "level": "intermediate",
  "heightCm": 170,
  "weightKg": 70,
  "yearOfBirth": 2000,
  "goal": "MUSCLE_GAIN_STRENGTH"
}
```

`goal` uses the same four values as `plans.goal`. No `timeZone`, no `healthCondition`.

`POST /logged-workouts`

```json
{
  "date": "2026-11-15",
  "activityType": "strength",
  "durationMin": 40,
  "distanceKm": null,
  "caloriesBurned": 280,
  "notes": null,
  "planId": 1,
  "exercises": [
    { "exerciseId": "push-up", "sets": 3, "reps": [10, 10, 8] }
  ]
}
```

Do not accept steps, heart rate, pace, speed, intensity, environment, or equipment. The client can compute those for display and must not send them.

Dates are `YYYY-MM-DD`. Ids are integers. The client stringifies ids and parses a workout date with `Date.parse(date + "T00:00:00Z")`.

The `POST /plans` response is specified in `AI_PLAN_GENERATION.md`.

## Enums

Keep these in one shared constants file.

**Goal:** `FAT_LOSS_CARDIO`, `MUSCLE_GAIN_STRENGTH`, `FAT_LOSS_HIIT`, `GENERAL_FITNESS`

**Level:** `beginner`, `intermediate`, `advanced`

**Gender:** `male`, `female`

**Activity:** `running`, `cycling`, `swimming`, `hiking`, `yoga`, `hiit`, `strength`, `mobility`, `pilates`, `other`

## Later (not in v1)

Nutrition plans, challenges and progress stats, reminders, timezone and language support, device sync (steps, heart rate), and a calendar view of logged workouts. Each can be added as a new table or nullable column without touching what's above.