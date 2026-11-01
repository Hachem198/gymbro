import React, { useMemo, useRef, useState } from "react";
import { View, Text, ScrollView } from "react-native";
import { useFitnessStore } from "../../lib/fitness-store";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import type {
  FitnessBuddyPlan,
  FitnessPlanExercise,
  FitnessBuddyScheduleWorkout,
} from "@/lib/types/fitness";
import { ExerciseCard } from "./ExerciseCard";
import {
  ExerciseDetailsBottomSheet,
  type ExerciseDetailsBottomSheetRef,
} from "./exercise-details";

interface PlanExercisesTabProps {
  plan: FitnessBuddyPlan;
  onExerciseCompleted?: () => void;
}

export const PlanExercisesTab: React.FC<PlanExercisesTabProps> = ({
  plan,
  onExerciseCompleted,
}) => {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();
  const exerciseDetailsRef = useRef<ExerciseDetailsBottomSheetRef>(null);
  const [selectedExercise, setSelectedExercise] =
    useState<FitnessPlanExercise | null>(null);
  const [selectedWorkout, setSelectedWorkout] =
    useState<FitnessBuddyScheduleWorkout | null>(null);

  const handleExercisePress = (
    exercise: FitnessPlanExercise,
    workout?: FitnessBuddyScheduleWorkout,
  ) => {
    setSelectedExercise(exercise);
    setSelectedWorkout(workout || null);
    exerciseDetailsRef.current?.open();
  };

  const planWorkouts = useFitnessStore((state) => state.planWorkouts);
  const workouts = planWorkouts.filter((workout) => workout.planId === plan._id);

  // Group workouts by week
  const workoutsByWeek = useMemo(() => {
    if (!workouts) return {};

    const weeks: Record<number, typeof workouts> = {};

    workouts.forEach((workout) => {
      const workoutDate = new Date(workout.date);
      const planStartDate = new Date(plan.planStartDate);
      const diffTime = Math.abs(
        workoutDate.getTime() - planStartDate.getTime(),
      );
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const weekNumber = Math.ceil(diffDays / 7);

      if (!weeks[weekNumber]) {
        weeks[weekNumber] = [];
      }
      weeks[weekNumber].push(workout);
    });

    // Sort workouts within each week by date
    Object.keys(weeks).forEach((weekKey) => {
      weeks[Number(weekKey)].sort((a, b) => a.date - b.date);
    });

    return weeks;
  }, [workouts, plan.planStartDate]);

  const locale = i18n.language || "en";
  const weekdayFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "long" }),
    [locale],
  );
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }),
    [locale],
  );

  if (workouts === undefined) {
    return (
      <View className="flex-1 items-center justify-center px-6">
        <Text
          className="text-center text-lg"
          style={{ color: colors.fitnessBuddy.mutedForeground }}
        >
          {t("fitnessBuddy.plans.loading")}
        </Text>
      </View>
    );
  }

  const weekNumbers = Object.keys(workoutsByWeek)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <>
      <ScrollView
        className="flex-1"
        style={{ backgroundColor: colors.fitnessBuddy.background }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 py-4">
          {weekNumbers.map((weekNumber) => (
            <View key={weekNumber} className="mb-6">
              {/* Week Header */}
              <View
                className="mb-4 rounded-2xl p-4"
                style={{ backgroundColor: colors.fitnessBuddy.card }}
              >
                <Text
                  className="text-xl font-bold"
                  style={{ color: colors.fitnessBuddy.foreground }}
                >
                  {t("fitnessBuddy.exerciseDetails.week")} {weekNumber}
                </Text>
                <Text
                  className="text-sm"
                  style={{ color: colors.fitnessBuddy.mutedForeground }}
                >
                  {workoutsByWeek[weekNumber].length}{" "}
                  {t("fitnessBuddy.exerciseDetails.workouts")}
                </Text>
              </View>

              {/* Workouts in Week */}
              {workoutsByWeek[weekNumber].map((workout, index) => {
                const workoutDate = new Date(workout.date);
                const dayName = weekdayFormatter.format(workoutDate);
                const dateStr = dateFormatter.format(workoutDate);

                return (
                  <View key={workout._id} className="mb-6">
                    {/* Day Header Row */}
                    <View className="mb-2 flex-row items-center justify-between">
                      <Text
                        className="text-base font-bold"
                        style={{ color: colors.fitnessBuddy.foreground }}
                      >
                        {t("fitnessBuddy.exerciseDetails.day")} {index + 1} •{" "}
                        {dayName}
                      </Text>
                      <Text
                        className="text-xs font-semibold"
                        style={{ color: colors.fitnessBuddy.mutedForeground }}
                      >
                        {dateStr}
                      </Text>
                    </View>

                    {/* Consolidated workout card */}
                    <View
                      className="rounded-2xl p-4"
                      style={{ backgroundColor: colors.fitnessBuddy.card }}
                    >
                      {/* Workout title and status */}
                      <View className="mb-3 flex-row items-center justify-between">
                        <Text
                          className="flex-1 pr-3 text-base font-semibold"
                          numberOfLines={1}
                          style={{ color: colors.fitnessBuddy.foreground }}
                        >
                          {workout.name}
                        </Text>
                        <View
                          className="rounded-full px-3 py-1"
                          style={{
                            backgroundColor: workout.completed
                              ? colors.fitnessBuddy.primary
                              : colors.fitnessBuddy.muted,
                          }}
                        >
                          <Text
                            className="text-xs font-bold"
                            style={{
                              color: workout.completed
                                ? colors.fitnessBuddy.foreground
                                : colors.fitnessBuddy.mutedForeground,
                            }}
                          >
                            {workout.completed
                              ? t("fitnessBuddy.exerciseDetails.completed")
                              : t("fitnessBuddy.exerciseDetails.pending")}
                          </Text>
                        </View>
                      </View>

                      {/* Workout meta */}
                      <View className="mb-3 flex-row items-center justify-between">
                        <Text
                          className="text-xs font-medium"
                          style={{ color: colors.fitnessBuddy.mutedForeground }}
                        >
                          {t("fitnessBuddy.exerciseDetails.duration")}
                        </Text>
                        <Text
                          className="text-xs font-bold"
                          style={{ color: colors.fitnessBuddy.foreground }}
                        >
                          {workout.durationMin}{" "}
                          {t("fitnessBuddy.exerciseDetails.min")}
                        </Text>
                      </View>
                      {workout.targetKm && (
                        <View className="mb-4 flex-row items-center justify-between">
                          <Text
                            className="text-xs font-medium"
                            style={{
                              color: colors.fitnessBuddy.mutedForeground,
                            }}
                          >
                            {t("fitnessBuddy.exerciseDetails.target")}
                          </Text>
                          <Text
                            className="text-xs font-bold"
                            style={{ color: colors.fitnessBuddy.foreground }}
                          >
                            {t(
                              "fitnessBuddy.exerciseDetails.kilometers",
                              "{{distance}} km",
                              { distance: workout.targetKm },
                            )}
                          </Text>
                        </View>
                      )}

                      {/* Exercises list */}
                      <View>
                        {workout.exercisesIds.map((exerciseData, exIndex) => {
                          const exerciseDetail = plan.exercises?.find(
                            (ex) => ex.exerciseId === exerciseData.exerciseId,
                          );
                          if (!exerciseDetail) return null;
                          return (
                            <ExerciseCard
                              key={`${workout._id}-${exIndex}`}
                              exercise={exerciseDetail}
                              isCompleted={exerciseData.isCompleted || false}
                              onPress={() =>
                                handleExercisePress(exerciseDetail, workout)
                              }
                            />
                          );
                        })}
                      </View>

                      {workout.notes && (
                        <Text
                          className="mt-2 text-xs"
                          style={{ color: colors.fitnessBuddy.mutedForeground }}
                        >
                          {t("fitnessBuddy.exerciseDetails.notes")}:{" "}
                          {workout.notes}
                        </Text>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Exercise Details Bottom Sheet - Rendered outside ScrollView */}
      <ExerciseDetailsBottomSheet
        ref={exerciseDetailsRef}
        exercise={selectedExercise}
        planWorkoutId={selectedWorkout?._id}
        isCompleted={
          selectedExercise && selectedWorkout
            ? selectedWorkout.exercisesIds.find(
                (e: { exerciseId: string; isCompleted?: boolean }) =>
                  e.exerciseId === selectedExercise.exerciseId,
              )?.isCompleted || false
            : false
        }
        onCompletionChange={() => {
          // Force re-render to update the UI
          setSelectedExercise({ ...selectedExercise! });
        }}
        onExerciseCompleted={onExerciseCompleted}
      />
    </>
  );
};
