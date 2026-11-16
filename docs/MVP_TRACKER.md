# MVP tracker

Statuses: `blocked` | `running` | `review` | `merged`.

| Task | Status | Branch | Depends on | Acceptance |
| --- | --- | --- | --- | --- |
| 1 Goal vocabulary | merged | mvp/t1-goal-vocabulary | — | typecheck pass; rg zero old goal strings |
| 2 Schema can store an AI plan | merged | mvp/t2-schema | 1 | typecheck pass; plan arrays NOT NULL; legacy rows still read; prisma migrate diff empty |
| 3 Session survives login | merged | mvp/t3-session | — | typecheck pass; SecureStore only in session.ts; accessToken only in login/register; device kill/reopen unverified |
| 4 Onboarding writes the profile | merged | mvp/t4-onboarding | 1, 3 | typecheck pass; GET profile 404 then PUT 200 then GET 200; profiles row exists; device reopen unverified |
| 5 POST /plans fake week | merged | mvp/t5-plans | 1, 2 | typecheck pass; no-profile 404; 12 cardio workouts; other user 404 |
| 6 Plan form calls the backend | merged | mvp/t6-plan-form | 3, 4, 5 | merged 3eca53c (ff50228). Tests skipped |
| 7 Calendar and completion | merged | main | 3, 5, 6 | 85d1f39. PATCH exercise completion. Tests skipped |
| 8 Replace fake week with agents | merged | main | 5, then after 6 | b8de418. OpenRouter code. OPENROUTER_API_KEY missing. No live model call. Tests skipped |
| 9 Whole loop | skipped | — | 7, 8 | skipped at the user's request |

Wave A running: task 1 and task 3 in isolated worktrees. Nothing else starts until those are reviewed and merged.
