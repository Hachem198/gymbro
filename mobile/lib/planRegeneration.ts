import type { GymbroPlan } from "@/lib/types/fitness";

const DAY_MS = 24 * 60 * 60 * 1000;

export function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isPlanActive(plan: GymbroPlan): boolean {
  return plan.status !== "replaced";
}

export function findActivePlan(
  plans: GymbroPlan[],
  today = localDateKey(),
): GymbroPlan | undefined {
  return plans.find(
    (plan) => isPlanActive(plan) && (!plan.endDate || plan.endDate >= today),
  );
}

export function remainingWeeks(
  plan: GymbroPlan,
  today = localDateKey(),
): number {
  if (!plan.endDate || plan.endDate < today) return plan.planDurationInWeeks;
  const days =
    (Date.parse(`${plan.endDate}T00:00:00Z`) -
      Date.parse(`${today}T00:00:00Z`)) /
      DAY_MS +
    1;
  return Math.min(24, Math.max(1, Math.ceil(days / 7)));
}
