import { Icon } from "../ui/Icon";
import { useThemeColors } from "@/contexts/ThemeContext";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import type { PlanGeneratorAgentResult } from "@/lib/types/fitness";

interface PlanReviewProps {
  plan: (PlanGeneratorAgentResult & { planId: string }) | null;
}

export const PlanReview: React.FC<PlanReviewProps> = ({ plan }) => {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();

  if (!plan) {
    return null;
  }

  const planStats = useMemo(() => {
    const totalWorkouts = plan.weeklySchedules.reduce(
      (sum, schedule) => sum + schedule.workouts.length,
      0,
    );
    const strengthWorkouts = plan.weeklySchedules.reduce(
      (sum, schedule) =>
        sum + schedule.workouts.filter((w) => w.type === "strength").length,
      0,
    );
    const cardioWorkouts = plan.weeklySchedules.reduce(
      (sum, schedule) =>
        sum + schedule.workouts.filter((w) => w.type === "cardio").length,
      0,
    );
    const totalExercises = plan.exercises.length;

    const startDate = new Date(plan.planStartDate);
    const formattedStartDate = startDate.toLocaleDateString(i18n.language, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const endDate = new Date(plan.planStartDate);
    endDate.setDate(endDate.getDate() + plan.planDurationInWeeks * 7);
    const formattedEndDate = endDate.toLocaleDateString(i18n.language, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    return {
      totalWorkouts,
      strengthWorkouts,
      cardioWorkouts,
      totalExercises,
      startDate: formattedStartDate,
      endDate: formattedEndDate,
    };
  }, [plan, i18n.language]);

  const dayNames = [
    t("common.days.sunday", "Sun"),
    t("common.days.monday", "Mon"),
    t("common.days.tuesday", "Tue"),
    t("common.days.wednesday", "Wed"),
    t("common.days.thursday", "Thu"),
    t("common.days.friday", "Fri"),
    t("common.days.saturday", "Sat"),
  ];

  return (
    <ScrollView
      className="flex-1"
      showsVerticalScrollIndicator={false}
      contentContainerClassName="px-6 py-4"
    >
      {/* Plan Name */}
      <View className="mb-6">
        <Text
          className="mb-2 text-2xl font-bold"
          style={{ color: colors.fitnessBuddy.foreground }}
        >
          {plan.name}
        </Text>
        <Text
          className="text-base"
          style={{ color: colors.fitnessBuddy.mutedForeground }}
        >
          {planStats.startDate} - {planStats.endDate} •{" "}
          {plan.planDurationInWeeks} {t("fitnessBuddy.addPlan.weeks", "weeks")}
        </Text>
      </View>

      {/* Plan Stats */}
      <View
        className="mb-6 rounded-2xl p-4"
        style={{ backgroundColor: colors.fitnessBuddy.muted + "40" }}
      >
        <View className="mb-4 flex-row items-center justify-between">
          <View className="flex-1">
            <Text
              className="text-sm"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {t("fitnessBuddy.addPlan.sessionsPerWeek", "Sessions/week")}
            </Text>
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {plan.sessionsPerWeek}
            </Text>
          </View>
          <View className="flex-1">
            <Text
              className="text-sm"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {t("fitnessBuddy.addPlan.totalWorkouts", "Total workouts")}
            </Text>
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {planStats.totalWorkouts}
            </Text>
          </View>
          <View className="flex-1">
            <Text
              className="text-sm"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {t("fitnessBuddy.addPlan.exercises", "Exercises")}
            </Text>
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {planStats.totalExercises}
            </Text>
          </View>
        </View>
      </View>

      {/* Workout Types */}
      {(planStats.strengthWorkouts > 0 || planStats.cardioWorkouts > 0) && (
        <View className="mb-6">
          <Text
            className="mb-3 text-lg font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.addPlan.workoutTypes", "Workout Types")}
          </Text>
          <View className="flex-row gap-3">
            {planStats.strengthWorkouts > 0 && (
              <View
                className="flex-1 rounded-xl p-3"
                style={{ backgroundColor: colors.fitnessBuddy.primary + "20" }}
              >
                <View className="mb-1 flex-row items-center gap-2">
                  <Icon name="barbell-outline"
                    size={20}
                    color={colors.fitnessBuddy.primary}
                  />
                  <Text
                    className="text-sm font-semibold"
                    style={{ color: colors.fitnessBuddy.foreground }}
                  >
                    {t("fitnessBuddy.addPlan.strength", "Strength")}
                  </Text>
                </View>
                <Text
                  className="text-xl font-bold"
                  style={{ color: colors.fitnessBuddy.primary }}
                >
                  {planStats.strengthWorkouts}
                </Text>
              </View>
            )}
            {planStats.cardioWorkouts > 0 && (
              <View
                className="flex-1 rounded-xl p-3"
                style={{ backgroundColor: "#EF4444" + "20" }}
              >
                <View className="mb-1 flex-row items-center gap-2">
                  <Icon name="heart-outline" size={20} color="#EF4444" />
                  <Text
                    className="text-sm font-semibold"
                    style={{ color: colors.fitnessBuddy.foreground }}
                  >
                    {t("fitnessBuddy.addPlan.cardio", "Cardio")}
                  </Text>
                </View>
                <Text
                  className="text-xl font-bold"
                  style={{ color: "#EF4444" }}
                >
                  {planStats.cardioWorkouts}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Nutrition Plan */}
      {plan.nutritionPlan && (
        <View className="mb-6">
          <Text
            className="mb-3 text-lg font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.addPlan.nutritionPlan", "Nutrition Plan")}
          </Text>
          <View
            className="rounded-2xl p-4"
            style={{ backgroundColor: colors.fitnessBuddy.muted + "40" }}
          >
            <View className="mb-3 flex-row items-center justify-between">
              <Text
                className="text-sm"
                style={{ color: colors.fitnessBuddy.mutedForeground }}
              >
                {t("fitnessBuddy.addPlan.calories", "Calories/day")}
              </Text>
              <Text
                className="text-lg font-bold"
                style={{ color: colors.fitnessBuddy.foreground }}
              >
                {plan.nutritionPlan.caloriesPerDay}
              </Text>
            </View>
            <View className="mb-3 flex-row items-center justify-between">
              <Text
                className="text-sm"
                style={{ color: colors.fitnessBuddy.mutedForeground }}
              >
                {t("fitnessBuddy.addPlan.protein", "Protein")}
              </Text>
              <Text
                className="text-lg font-bold"
                style={{ color: colors.fitnessBuddy.foreground }}
              >
                {plan.nutritionPlan.proteinsPerDay}g
              </Text>
            </View>
            <View className="mb-3 flex-row items-center justify-between">
              <Text
                className="text-sm"
                style={{ color: colors.fitnessBuddy.mutedForeground }}
              >
                {t("fitnessBuddy.addPlan.carbs", "Carbs")}
              </Text>
              <Text
                className="text-lg font-bold"
                style={{ color: colors.fitnessBuddy.foreground }}
              >
                {plan.nutritionPlan.carbohydratesPerDay}g
              </Text>
            </View>
            <View className="mb-3 flex-row items-center justify-between">
              <Text
                className="text-sm"
                style={{ color: colors.fitnessBuddy.mutedForeground }}
              >
                {t("fitnessBuddy.addPlan.fats", "Fats")}
              </Text>
              <Text
                className="text-lg font-bold"
                style={{ color: colors.fitnessBuddy.foreground }}
              >
                {plan.nutritionPlan.fatsPerDay}g
              </Text>
            </View>
            {plan.nutritionPlan.meals.length > 0 && (
              <View className="mt-4">
                <Text
                  className="mb-2 text-sm font-semibold"
                  style={{ color: colors.fitnessBuddy.foreground }}
                >
                  {t("fitnessBuddy.addPlan.meals", "Meals")}
                </Text>
                {plan.nutritionPlan.meals.map((meal, index) => (
                  <View
                    key={index}
                    className="mb-2 rounded-lg p-2"
                    style={{
                      backgroundColor: colors.fitnessBuddy.background,
                    }}
                  >
                    <Text
                      className="mb-1 text-sm font-medium"
                      style={{ color: colors.fitnessBuddy.foreground }}
                    >
                      {meal.name}
                    </Text>
                    {meal.foods.map((food, foodIndex) => (
                      <Text
                        key={foodIndex}
                        className="text-xs"
                        style={{ color: colors.fitnessBuddy.mutedForeground }}
                      >
                        • {food.name} ({food.quantity}
                        {food.unit})
                      </Text>
                    ))}
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      )}

      {/* Weekly Schedule Preview */}
      <View className="mb-6">
        <Text
          className="mb-3 text-lg font-semibold"
          style={{ color: colors.fitnessBuddy.foreground }}
        >
          {t("fitnessBuddy.addPlan.weeklySchedule", "Weekly Schedule")}
        </Text>
        <View className="gap-2">
          {plan.weeklySchedules.map((schedule, index) => {
            const dayName =
              dayNames[schedule.dayInWeek] || `Day ${schedule.dayInWeek}`;

            return (
              <View
                key={index}
                className="rounded-xl p-3"
                style={{ backgroundColor: colors.fitnessBuddy.muted + "40" }}
              >
                <Text
                  className="mb-2 text-sm font-semibold"
                  style={{ color: colors.fitnessBuddy.foreground }}
                >
                  {dayName}
                </Text>
                {schedule.workouts.map((workout, workoutIndex) => (
                  <View key={workoutIndex} className="mb-1">
                    <Text
                      className="text-sm"
                      style={{ color: colors.fitnessBuddy.mutedForeground }}
                    >
                      • {workout.name} ({workout.durationMin}
                      {t("fitnessBuddy.addPlan.min", "min")})
                    </Text>
                  </View>
                ))}
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
};
