/**
 * Repeats one week across the plan. Day 1 is startDate. Dates are UTC.
 */
import type { WeeklyPlan } from "./schemas";

export type DatedSession = WeeklyPlan["sessions"][number] & { date: string };

export function expandToDates(
  weekly: WeeklyPlan,
  startDate: string,
  weeks: number,
): DatedSession[] {
  const start = new Date(`${startDate}T00:00:00Z`);
  const workouts: DatedSession[] = [];

  for (let week = 0; week < weeks; week++) {
    for (const session of weekly.sessions) {
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + week * 7 + (session.day - 1));
      workouts.push({ ...session, date: date.toISOString().slice(0, 10) });
    }
  }

  return workouts;
}
