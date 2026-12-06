import { useThemeColors } from "@/contexts/ThemeContext";
import CheckCircle from "lucide-react-native/dist/esm/icons/circle-check-big";
import Dumbbell from "lucide-react-native/dist/esm/icons/dumbbell";
import Heart from "lucide-react-native/dist/esm/icons/heart";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";
import type { GymbroScheduleWorkout } from "@/lib/types/fitness";
import { CircularProgress } from "../shared/CircularProgress";

interface PlanCardProps {
  plan: {
    _id: string;
    name: string;
    goal: string;
    level: string;
    planDurationInWeeks: number;
    sessionsPerWeek: number;
    planStartDate: string;
    status?: string;
    createdAt?: number;
  };
  workouts?: GymbroScheduleWorkout[];
  onPress?: () => void;
}

export const PlanCard: React.FC<PlanCardProps> = ({
  plan,
  workouts = [],
  onPress,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  const generatedOnLabel = React.useMemo(() => {
    const createdAt = plan.createdAt;
    if (typeof createdAt !== "number") return null;

    const formattedDate = new Date(createdAt).toLocaleDateString(
      undefined,
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      },
    );

    return t("gymbro.plans.generatedOn", "Generated {date}", {
      date: formattedDate,
    });
  }, [plan.createdAt, t]);

  // Calculate progression and stats from workouts
  const totalWorkouts = workouts.length;
  const completedWorkouts = workouts.filter(
    (workout) => workout.completed,
  ).length;
  const progressPercentage =
    totalWorkouts > 0 ? (completedWorkouts / totalWorkouts) * 100 : 0;

  // Calculate completed duration
  const completedDuration = workouts
    .filter((workout) => workout.completed)
    .reduce((total, workout) => total + workout.durationMin, 0);

  // Calculate total exercises and completed exercises
  const totalExercises = workouts.reduce(
    (total, workout) => total + workout.exercisesIds.length,
    0,
  );
  const completedExercises = workouts.reduce(
    (total, workout) =>
      total + workout.exercisesIds.filter((ex) => ex.isCompleted).length,
    0,
  );

  // Calculate weekly progress
  const weeksCompleted = Math.floor(completedWorkouts / plan.sessionsPerWeek);
  const totalWeeks = plan.planDurationInWeeks;

  // Group workouts by type
  const strengthWorkouts = workouts.filter(
    (workout) => workout.type === "strength",
  );
  const cardioWorkouts = workouts.filter(
    (workout) => workout.type === "cardio",
  );

  const strengthDuration = strengthWorkouts.reduce(
    (total, workout) => total + workout.durationMin,
    0,
  );

  const isReplaced = plan.status === "replaced";

  return (
    <TouchableOpacity
      className="mb-6 rounded-3xl p-6"
      style={{
        backgroundColor: colors.gymbro.card,
        opacity: isReplaced ? 0.6 : 1,
      }}
      onPress={onPress}
      activeOpacity={0.8}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`Plan: ${plan.name}`}
    >
      {/* Header */}
      <View className="mb-8">
        <View className="mb-4 flex-row items-center justify-between">
          <View className="flex-1">
            {isReplaced && (
              <View
                className="mb-2 self-start rounded-full px-3 py-1"
                style={{ backgroundColor: colors.gymbro.muted }}
              >
                <Text
                  className="text-xs font-semibold"
                  style={{ color: colors.gymbro.mutedForeground }}
                >
                  {t("gymbro.plans.replaced", "Replaced")}
                </Text>
              </View>
            )}
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.gymbro.foreground }}
            >
              {plan.name}
            </Text>
            <Text
              className="text-base"
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {t(`gymbro.plans.goals.${plan.goal}`)} •{" "}
              {t(`gymbro.plans.levels.${plan.level}`)}
            </Text>
            {!!generatedOnLabel && (
              <Text
                className="mt-1 text-sm"
                style={{ color: colors.gymbro.mutedForeground }}
              >
                {generatedOnLabel}
              </Text>
            )}
          </View>
          <View className="items-end">
            <View className="flex-row items-center">
              <CheckCircle
                size={24}
                color={colors.gymbro.primary}
                style={{ marginRight: 8 }}
              />
              <Text
                className="text-2xl font-bold"
                style={{ color: colors.gymbro.foreground }}
              >
                {completedWorkouts}/{totalWorkouts}
              </Text>
            </View>
            <Text
              className="text-sm font-semibold"
              style={{ color: colors.gymbro.primary }}
            >
              {t("gymbro.plans.progress.complete", {
                percentage: Math.round(progressPercentage),
              })}
            </Text>
          </View>
        </View>
      </View>

      {/* Circular Progress */}
      <View className="mb-8 items-center">
        <CircularProgress
          progress={progressPercentage}
          size={160}
          strokeWidth={12}
          backgroundColor={colors.gymbro.background}
          progressColor={colors.gymbro.primary}
          children={() => (
            <View className="items-center justify-center">
              <Text
                className="mb-2 text-center font-medium"
                style={{ color: colors.gymbro.primary, fontSize: 28 }}
              >
                {`${completedWorkouts}/${totalWorkouts}`}
              </Text>
              <Text
                className="text-center text-sm font-medium"
                style={{ color: colors.gymbro.mutedForeground }}
              >
                {t("gymbro.plans.workouts")}
              </Text>
            </View>
          )}
        />

        {/* Progress indicators */}
        <View className="mt-8">
          <View className="mb-4 flex-row items-center justify-between gap-12">
            <View className="items-center">
              <View
                className="mb-2 h-4 w-4 rounded-full"
                style={{ backgroundColor: colors.gymbro.primary }}
              />
              <Text
                className="text-sm font-semibold"
                style={{ color: colors.gymbro.foreground }}
              >
                {t("gymbro.plans.progress.exercises")}
              </Text>
              <Text
                className="text-xl font-bold"
                style={{ color: colors.gymbro.primary }}
              >
                {completedExercises}/{totalExercises}
              </Text>
            </View>
            <View className="items-center">
              <View
                className="mb-2 h-4 w-4 rounded-full"
                style={{ backgroundColor: "#F59E0B" }}
              />
              <Text
                className="text-sm font-semibold"
                style={{ color: colors.gymbro.foreground }}
              >
                {t("gymbro.plans.progress.weeks")}
              </Text>
              <Text className="text-xl font-bold" style={{ color: "#F59E0B" }}>
                {weeksCompleted}/{totalWeeks}
              </Text>
            </View>
            <View className="items-center">
              <View
                className="mb-2 h-4 w-4 rounded-full"
                style={{ backgroundColor: "#8B5CF6" }}
              />
              <Text
                className="text-sm font-semibold"
                style={{ color: colors.gymbro.foreground }}
              >
                {t("gymbro.plans.progress.time")}
              </Text>
              <Text className="text-xl font-bold" style={{ color: "#8B5CF6" }}>
                {completedDuration}m
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Workout Sections */}
      <View className="space-y-3">
        {/* Strength Training */}
        {strengthWorkouts.length > 0 && (
          <View
            className="flex-row items-center rounded-2xl p-4"
            style={{
              backgroundColor: colors.gymbro.primary + "10",
              borderWidth: 1,
              borderColor: colors.gymbro.primary + "20",
            }}
          >
            <View
              className="mr-3 h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: colors.gymbro.primary + "20" }}
            >
              <Dumbbell size={20} color={colors.gymbro.primary} />
            </View>
            <View className="flex-1">
              <Text
                className="text-base font-bold"
                style={{ color: colors.gymbro.primary }}
              >
                {t("gymbro.plans.workoutTypes.weightTraining")}
              </Text>
              <Text
                className="text-xs font-medium"
                style={{ color: colors.gymbro.mutedForeground }}
              >
                {t("gymbro.plans.workoutTypes.workoutCount", {
                  count: strengthWorkouts.length,
                })}
              </Text>
            </View>
            <View
              className="rounded-xl px-3 py-1.5"
              style={{ backgroundColor: colors.gymbro.primary }}
            >
              <Text
                className="text-xs font-bold"
                style={{ color: colors.gymbro.foreground }}
              >
                {strengthDuration}m
              </Text>
            </View>
          </View>
        )}

        {/* Cardio */}
        {cardioWorkouts.length > 0 && (
          <View
            className="flex-row items-center rounded-2xl p-4"
            style={{
              backgroundColor: "#F59E0B" + "10",
              borderWidth: 1,
              borderColor: "#F59E0B" + "20",
            }}
          >
            <View
              className="mr-3 h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: "#F59E0B" + "20" }}
            >
              <Heart size={20} color="#F59E0B" />
            </View>
            <View className="flex-1">
              <Text
                className="text-base font-bold"
                style={{ color: "#F59E0B" }}
              >
                {t("gymbro.plans.workoutTypes.cardioCare")}
              </Text>
              <Text
                className="text-xs font-medium"
                style={{ color: colors.gymbro.mutedForeground }}
              >
                {t("gymbro.plans.workoutTypes.workoutCount", {
                  count: cardioWorkouts.length,
                })}
              </Text>
            </View>
            <View
              className="rounded-xl px-3 py-1.5"
              style={{ backgroundColor: "#F59E0B" }}
            >
              <Text className="text-xs font-bold" style={{ color: "#FFFFFF" }}>
                {totalWorkouts} {t("gymbro.plans.workouts")}
              </Text>
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};
