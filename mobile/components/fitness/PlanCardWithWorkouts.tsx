import React from "react";
import { useFitnessStore } from "../../lib/fitness-store";
import { PlanCard } from "./PlanCard";
import type { FitnessBuddyPlan } from "@/lib/types/fitness";

interface PlanCardWithWorkoutsProps {
  plan: FitnessBuddyPlan;
  onPress?: () => void;
}

export const PlanCardWithWorkouts: React.FC<PlanCardWithWorkoutsProps> = ({
  plan,
  onPress,
}) => {
  const planWorkouts = useFitnessStore((state) => state.planWorkouts);
  const workouts = planWorkouts.filter((workout) => workout.planId === plan._id);

  return <PlanCard plan={plan} workouts={workouts ?? []} onPress={onPress} />;
};
