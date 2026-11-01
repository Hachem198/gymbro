import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useFitnessStore } from "../../lib/fitness-store";
import { useThemeColors } from "@/contexts/ThemeContext";
import type { FitnessBuddyPlan } from "@/lib/types/fitness";
import { PlanCalendar } from "./PlanCalendar";

interface PlanOverviewTabProps {
  plan: FitnessBuddyPlan;
}

export const PlanOverviewTab: React.FC<PlanOverviewTabProps> = ({ plan }) => {
  const colors = useThemeColors();
  const planWorkouts = useFitnessStore((state) => state.planWorkouts);
  const workouts = planWorkouts.filter((workout) => workout.planId === plan._id);

  return (
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: colors.fitnessBuddy.background }}
      showsVerticalScrollIndicator={false}
    >
      <View className="px-6 py-4">
        {/* Calendar */}
        <PlanCalendar workouts={workouts} />
      </View>
    </ScrollView>
  );
};
