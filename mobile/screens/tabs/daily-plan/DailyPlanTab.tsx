import type {
  FitnessBuddyScheduleWorkout,
  FitnessPlanExercise,
} from "@/lib/types/fitness";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useFitnessStore } from "../../../lib/fitness-store";
import React, { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import {
  ExerciseDetailsBottomSheet,
  type ExerciseDetailsBottomSheetRef,
} from "../../../components/fitness/exercise-details/ExerciseDetailsBottomSheet";
import { useFitnessBuddyContext } from "../../../contexts/fitness-context";
import { DaySelector } from "./DaySelector";
import { WorkoutCard } from "./WorkoutCard";

// Helper: start/end of day in UTC
function getDayBounds(d: Date): { start: number; end: number } {
  const start = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()),
  ).getTime();
  const end = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1),
  ).getTime();
  return { start, end };
}

// Helper: check if two dates are the same day
function isSameDay(date1: Date, date2: Date): boolean {
  const bounds1 = getDayBounds(date1);
  const bounds2 = getDayBounds(date2);
  return bounds1.start === bounds2.start;
}

interface DailyPlanTabProps {
  onExerciseCompleted?: () => void;
}

export const DailyPlanTab: React.FC<DailyPlanTabProps> = React.memo(({
  onExerciseCompleted,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const today = new Date();
    const todayUTC = new Date(
      Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()),
    );
    return todayUTC;
  });
  // const [showNutritionModal, setShowNutritionModal] = useState(false);
  const [selectedExercise, setSelectedExercise] =
    useState<FitnessPlanExercise | null>(null);
  const [selectedWorkout, setSelectedWorkout] =
    useState<FitnessBuddyScheduleWorkout | null>(null);
  const exerciseDetailsRef = useRef<ExerciseDetailsBottomSheetRef>(null);

  const { plans, getExerciseDetails } = useFitnessBuddyContext();

  const plansById = useMemo(() => {
    const map = new Map<string, string>();
    plans?.forEach((plan) => {
      map.set(plan._id, plan.name);
    });
    return map;
  }, [plans]);

  const workouts = useFitnessStore((state) => state.planWorkouts);

  const dayWorkouts = useMemo(() => {
    if (!workouts) return [] as FitnessBuddyScheduleWorkout[];
    const { start, end } = getDayBounds(selectedDate);


    return workouts
      .filter((w) => w.date >= start && w.date < end)
      .sort((a, b) => a.date - b.date);
  }, [workouts, selectedDate]);

  // Build exercise progress for each workout using plan.exercises
  const buildProgress = (
    w: FitnessBuddyScheduleWorkout,
  ): {
    completed: number;
    total: number;
  } => {
    const total = w.exercisesIds.length;
    const completed = w.exercisesIds.filter((e) => e.isCompleted).length;
    return { completed, total };
  };

  const handleExercisePress = (
    exercise: FitnessPlanExercise,
    workout?: FitnessBuddyScheduleWorkout,
  ) => {
    setSelectedExercise(exercise);
    setSelectedWorkout(workout || null);
    exerciseDetailsRef.current?.open();
  };

  // Loading/empty states
  if (plans === undefined) {
    return (
      <View className="flex-1 items-center justify-center px-6">
        <Text style={{ color: colors.fitnessBuddy.mutedForeground }}>
          {t("fitnessBuddy.plans.loading")}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      {/* Day selector */}
      <DaySelector selectedDate={selectedDate} onDateSelect={setSelectedDate} />

      {/* Day title */}
      <View className="px-4 pb-2">
        <Text
          className="text-lg font-bold"
          style={{ color: colors.fitnessBuddy.foreground }}
        >
          {isSameDay(selectedDate, new Date())
            ? t("fitnessBuddy.exerciseDetails.today", { defaultValue: "Today" })
            : selectedDate.toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
        </Text>
      </View>

      {/* Workouts list (and nutrition card grouped within) */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-2">
          {/* {activePlan?.nutritionPlan && (
            <NutritionCard
              nutritionPlan={activePlan.nutritionPlan}
              onPress={() => setShowNutritionModal(true)}
            />
          )} */}

          {dayWorkouts.length === 0 ? (
            <View className="items-center justify-center py-16">
              <Text style={{ color: colors.fitnessBuddy.mutedForeground }}>
                {t("fitnessBuddy.plans.noWorkouts", {
                  defaultValue: "No workouts planned for this day",
                })}
              </Text>
            </View>
          ) : (
            dayWorkouts.map((w) => {
              const { completed, total } = buildProgress(w);
              const exercisesDetails: FitnessPlanExercise[] = w.exercisesIds
                .map((e) => getExerciseDetails(e.exerciseId))
                .filter((e) => e !== undefined);
              const planName = plansById.get(w.planId);

              return (
                <WorkoutCard
                  key={w._id}
                  workout={w}
                  exercisesDetails={exercisesDetails}
                  completed={completed}
                  total={total}
                  onExercisePress={(exercise) =>
                    handleExercisePress(exercise, w)
                  }
                  planName={planName}
                />
              );
            })
          )}
        </View>
        <View className="h-24"></View>
      </ScrollView>

      {/* Nutrition Details Modal */}
      {/* {activePlan?.nutritionPlan && (
        <NutritionModal
          visible={showNutritionModal}
          nutritionPlan={activePlan.nutritionPlan}
          onClose={() => setShowNutritionModal(false)}
        />
      )} */}

      {/* Exercise Details Bottom Sheet */}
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
    </View>
  );
});
