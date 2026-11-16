# MVP task plan

Nine tasks, in this order. Give an agent one task and the rules under it. Do not start a task until the ones it depends on are merged.

After task 1, tasks 2 and 3 can run at the same time. Task 5 waits on 2. Task 4 waits on 1 and 3. Task 6 waits on 3 and 5. Task 7 waits on 6. Task 8 waits on 5. Task 9 waits on 7 and 8.

Leave nutrition, challenges, stats, logged workouts, and `GET /users/me` alone. Those are not this MVP.

Shared rules for every backend task: copy the profile feature split (`router` maps paths, `controller` parses and calls `sendSuccess`, `service` holds rules, `repository` is the only file that touches Prisma). Log steps with `logger.info` and failures with `logger.error` from `backend/utils/logger.ts`. Responses stay inside the existing `{ success, data }` envelope. Mount new routers in `backend/index.ts` and nowhere else.

## Task 1 — One goal vocabulary

Depends on: nothing.

`models/src/fitness/enums.ts` `Goal` still uses the long strings (`CARDIO_EXERCISE_FOR_FAT_LOSS`, …). Profile validation and the AI spec must share one list. Change the enum to:

- `FAT_LOSS_CARDIO = "FAT_LOSS_CARDIO"`
- `MUSCLE_GAIN_STRENGTH = "MUSCLE_GAIN_STRENGTH"`
- `FAT_LOSS_HIIT = "FAT_LOSS_HIIT"`
- `GENERAL_FITNESS = "GENERAL_FITNESS"`

Update every call site:

- `mobile/components/fitness/PlanForm.tsx`
- `mobile/screens/onboarding/steps/overall-goal-step.tsx`
- `mobile/screens/onboarding/index.tsx`
- `mobile/hooks/useAddPlanForm.ts`
- `mobile/lib/fitness-store.ts`

Rename the matching keys in `mobile/messages/en/fitness.json` and `mobile/messages/fr/fitness.json` (there are two groups in each file). Keep the English and French labels as they are.

Done when a typecheck passes and no old goal string remains in the repo.

## Task 2 — Schema can store an AI plan

Depends on: task 1.

Add a new Prisma migration. Do not edit the three migrations already in `backend/prisma/migrations`.

- `exercises`: `gifUrl`, `bodyPart`, and `equipment` become optional. The AI flow only has a name and a slug.
- `plans`: add `environments String[]`, `bodyParts String[]`, `equipment String[]`, `notes String?`.
- `plan_workout_exercises`: add `notes String?`.

`backend/prisma/schema.prisma` must match the migration. Regenerate the client.

Done when `prisma migrate dev` applies on a database created from the existing migrations, and the old rows still read.

## Task 3 — Session actually survives login

Depends on: nothing. `expo-secure-store` is already in `mobile/package.json`.

Today `App.tsx` keeps `{ accessToken }` in `useState` and renders `<GymbroPage />` with no token. `mobile/lib/api.ts` is only called from login and register, and `API_URL` is hardcoded to `http://192.168.0.161:4000`.

Add `mobile/lib/session.ts`: `getToken`, `setToken`, `clearToken`, using SecureStore key `gymbro.accessToken`. `api()` reads that token and sends `Authorization: Bearer …`. Login and register stay public: pass `token: null` so a stale token is not attached.

Read the base URL from `EXPO_PUBLIC_API_URL`. Log the URL once at startup with `console.log`. If the env var is missing, log an error and throw a clear `ApiError` instead of calling a guessed IP.

`App.tsx`: on launch, read the token. Present means show `GymbroPage`. Absent means show login/register. After a successful auth call, `setToken` then enter the app. Add a logout control on `mobile/screens/tabs/profile.tsx` that calls `POST /auth/logout`, `clearToken`, and returns to login. That tab is currently a title only.

Done when killing and reopening the app keeps the user logged in, logout returns to the login screen, and no screen other than login/register imports a raw token.

## Task 4 — Onboarding writes the profile

Depends on: tasks 1 and 3.

`PUT /profile` and `GET /profile` already exist and require the token. Body shape is `{ gender, level, goal, heightCm, weightKg, yearOfBirth }`. A missing profile returns 404.

`mobile/screens/onboarding/index.tsx` `handleFinishOnboarding` only calls `upsertProfile` in Zustand. It sends `overallGoal`, `timeZone`, and `healthCondition`. Map it before the request: `goal: overallGoal`. Do not send `timeZone` or `healthCondition`. On success, write the returned profile into the Zustand store so the existing screens keep working (`overallGoal` = `goal`, `timeZone` = the device timezone, no health condition). Log success and log the error on failure. Stay on the last step if the request fails.

In `mobile/contexts/fitness-context.tsx`, when a session exists, `GET /profile` before deciding `showOnboarding`. 200 means hide onboarding and fill the store. 404 means show onboarding. Any other error means show a toast and stay on a retryable state, not a blank app.

Done when a new account is forced through onboarding, the row exists in `profiles`, and reopening the app skips onboarding.

## Task 5 — `POST /plans` with a fake week

Depends on: tasks 1 and 2. No LLM in this task.

Create `backend/features/plans/` with the same router / controller / service / repository split. Mount it at `/plans` behind `authenticate`.

Files inside that feature, not a new `src/` tree:

- `schemas.ts` — the request and weekly-plan Zod schemas from `docs/AI_PLAN_GENERATION.md` section 5. `goal` uses the `Goal` enum from `@gymbro/models`. `environments` uses `Environment`. `level` uses `Level`. `durationInWeeks` is 4, 8, 12, 16, or 24. `startDate` matches `YYYY-MM-DD`.
- `slug.ts` — `toExerciseId`: lowercase, trim, non-alphanumeric runs become `-`, trim hyphens.
- `expandToDates.ts` — day 1 is `startDate`, then repeat that week `durationInWeeks` times. Dates are `YYYY-MM-DD` in UTC.
- `fakeWeek.ts` — returns a valid weekly plan with exactly `sessionsPerWeek` sessions. `FAT_LOSS_CARDIO` sessions are `type: "cardio"` with `sets` and `reps` null and the work in `notes`. The other three goals are `type: "strength"` with `sets` and `reps`. This function is the only thing task 8 replaces.

`POST /plans`:

1. Validate the body.
2. Load the profile. No profile means 404 and nothing is written.
3. Build the fake week, expand the dates.
4. One `prisma.$transaction`: insert the plan (including `environments`, `bodyParts`, `equipment`, `notes`), upsert each exercise by slug (`name` set, gif/body/equipment left null), insert `plan_workouts` and `plan_workout_exercises`.
5. Return the JSON shape in section 9 of `docs/AI_PLAN_GENERATION.md` (plan fields, `exercises: [{ id, name }]`, workouts with exercises).

Also:

- `GET /plans` — this user's plans, newest first, without the nested workouts.
- `GET /plans/:id` — the same shape as `POST`, only if `userId` matches. Otherwise 404.
- `DELETE /plans/:id` — same ownership check. Cascade already removes workouts.

Log the user id, the goal, and how many workouts were inserted. On a transaction failure, log the error and write nothing.

Done when `POST /plans` for a user who has a profile creates rows you can read back with `GET /plans/:id`, and a second user gets 404 for that id.

## Task 6 — The plan form calls the backend

Depends on: tasks 3, 4, and 5.

`mobile/hooks/useAddPlanForm.ts` `handleSubmit` calls `buildLocalPlan` and then `commitGeneratedPlan`, which expands the week again in `mobile/lib/fitness-store.ts`. The server has already expanded it. Stop both.

`handleSubmit` posts to `/plans`:

- `equipments` goes out as `equipment`
- `Number(sessionsPerWeek) || 3`
- `Number(duration) || 8`
- `startDate` is today, local date, `YYYY-MM-DD`
- do not send `language`
- `goal`, `level`, `environments`, `bodyParts`, `notes` pass through

Keep the existing loading view until the response arrives. On failure, log it, toast the message, and return to the form.

Add one mapper, used here and in task 7. Server plan to the types the screens already render (`GymbroPlan`, `GymbroScheduleWorkout`, `FitnessPlanExercise` in `models/src/fitness/types.ts`):

- `id` becomes `String(id)` and is stored as `_id`
- `workouts[].date` becomes `Date.parse(date + "T00:00:00Z")`
- `exercises[].id` becomes `exerciseId`
- `gifUrl: ""`. `bodyParts`, `targetMuscles`, `secondaryMuscles`, `equipments`, `instructions` are `[]`
- copy `sets` and `reps` from the first workout row that uses that `exerciseId` onto the shared exercise
- build `weeklySchedules` from week 1 only, because `PlanReview` still reads that. `dayInWeek = new Date(date + "T00:00:00Z").getUTCDay()`

Write the mapped plan and the mapped workouts straight into the Zustand store. Do not run `expandDraftToWorkouts`.

Confirm only closes the sheet. The row is already saved. Dismiss calls `DELETE /plans/:id` and removes that plan from the store. Log both.

Done when creating a plan from the form shows it in the plans tab and a refresh against `GET /plans/:id` returns the same workouts. Dismiss deletes the row.

## Task 7 — Calendar and completion use the server

Depends on: tasks 3, 5, and 6.

The daily plan, calendar, and exercise checkbox read `useFitnessStore`. The checkbox calls `togglePlanWorkoutExercise` and never hits the API. `PATCH /plan-workouts/:id/complete` already exists. There is no exercise endpoint.

Backend, in the existing schedule feature: `PATCH /plan-workouts/:id/exercises/:exerciseId` with `{ isCompleted: boolean }`. Check ownership through `plans.userId`. Update that `plan_workout_exercises` row. Then set `plan_workouts.completed` to true when every exercise in that workout is completed, and to false otherwise. Return the workout detail that `GET /plan-workouts/:id` already returns. 404 when the workout is not this user's.

Client, reuse the mapper from task 6:

- After the profile load in `GymbroProvider`, `GET /plans`, then `GET /plans/:id` for each id, and replace `plans` and `planWorkouts` in the store. Log how many plans came back.
- `ExerciseDetailsBottomSheet` calls the new PATCH instead of only updating Zustand. Apply the response to that workout in the store.
- Where the UI marks a whole session done, call `PATCH /plan-workouts/:id/complete` and apply the response.
- On a failed call, put the previous store value back and toast the error.

Done when a completed exercise is still completed after the app restarts, and the workout's `completed` flag flips when the last exercise is checked.

## Task 8 — Replace the fake week with the agents

Depends on: task 5. Do this after task 6 so the app is usable while the model is wired.

Install `ai` and `@ai-sdk/openai` in `backend`. Add `OPENAI_API_KEY` to `backend/.env.example`. Model is `openai('gpt-4o-mini')`.

Under `backend/features/plans/ai/`:

- `prompts/orchestrator.prompt.ts`, `cardio.prompt.ts`, `strength.prompt.ts` — the three strings from section 6 of `docs/AI_PLAN_GENERATION.md`, each file exports one string.
- `agents/cardio.agent.ts` and `strength.agent.ts` — `generateObject` wrapped as a tool. The tool input is only `sessionsCount` and `minutesPerSession`. Profile, goal, level, environments, body parts, equipment, and notes are closed over.
- `agents/orchestrator.ts` — `generateText` with both tools, `stopWhen: stepCountIs(4)`. Log the tool names with `logger.info`. Parse the final text with the weekly-plan Zod schema. If this SDK version can return a structured object together with tools, use that and skip the manual parse.

`generatePlan.ts` calls the orchestrator. `POST /plans` calls that instead of `fakeWeek.ts`. Delete `fakeWeek.ts` once the swap works.

If the model output fails validation, retry once. A second failure returns 502 and the transaction never starts. Log both attempts.

Do not change the client, the transaction, or the response shape.

Done when each goal produces a week whose session count equals `sessionsPerWeek`, a muscle-gain request never logs `cardioAgent`, and a failed generation leaves zero new rows.

## Task 9 — Run the whole loop once

Depends on: tasks 7 and 8.

This agent does not add features. It runs the path and fixes only what breaks it.

1. Backend up with `DATABASE_URL`, `JWT_SECRET`, and `OPENAI_API_KEY`. `EXPO_PUBLIC_API_URL` points at that machine.
2. Register a new user.
3. Finish onboarding. Confirm a `profiles` row.
4. Kill the app, reopen it. Onboarding stays skipped.
5. Create one plan per goal from the form. Confirm rows in `plans`, `plan_workouts`, `plan_workout_exercises`, and `exercises`.
6. Confirm the plan is on the plans tab and the daily plan shows those dates.
7. Check every exercise in one workout. Confirm `completed` is true in the database and still true after restart.
8. Dismiss a plan. Confirm the row and its workouts are gone.
9. Logout, then log back in as the same user. The remaining plan is still there.

Write down any break with the request, the status code, and the log line. Fix that break inside the task that owns it. Do not add endpoints.
