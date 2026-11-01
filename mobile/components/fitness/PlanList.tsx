import React from "react";
import { FlatList, View } from "react-native";
import { PlanCardWithWorkouts } from "./PlanCardWithWorkouts";
import type { FitnessBuddyPlan } from "@/lib/types/fitness";

interface PlanListProps {
  plans: FitnessBuddyPlan[];
  onPlanPress?: (plan: FitnessBuddyPlan) => void;
}

export const PlanList: React.FC<PlanListProps> = ({ plans, onPlanPress }) => {
  const renderPlan = ({ item }: { item: FitnessBuddyPlan }) => (
    <PlanCardWithWorkouts plan={item} onPress={() => onPlanPress?.(item)} />
  );

  return (
    <View className="flex-1">
      <FlatList
        data={plans}
        renderItem={renderPlan}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
};
