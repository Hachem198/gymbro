import React, {
  useState,
  forwardRef,
  useImperativeHandle,
  useEffect,
} from "react";
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import X from "lucide-react-native/dist/esm/icons/x";
import CheckCircle2 from "lucide-react-native/dist/esm/icons/circle-check";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import { useFitnessStore } from "../../../lib/fitness-store";
import { showSuccessToast } from "@/lib/toast";
import Repeat from "lucide-react-native/dist/esm/icons/repeat";
import Timer from "lucide-react-native/dist/esm/icons/timer";
import Dumbbell from "lucide-react-native/dist/esm/icons/dumbbell";
import Package from "lucide-react-native/dist/esm/icons/package";
import TrendingUp from "lucide-react-native/dist/esm/icons/trending-up";
import { ExerciseGifViewer } from "./ExerciseGifViewer";
import { ExerciseInstructions } from "./ExerciseInstructions";
import { ExerciseInfoRow } from "./ExerciseInfoRow";
import { ExerciseMuscleGroups } from "./ExerciseMuscleGroups";
import { ExerciseBodyDiagram } from "./ExerciseBodyDiagram";
import type { FitnessPlanExercise } from "@/lib/types/fitness";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface ExerciseDetailsBottomSheetProps {
  exercise: FitnessPlanExercise | null;
  planWorkoutId?: string;
  isCompleted?: boolean;
  onCompletionChange?: () => void;
  onExerciseCompleted?: () => void;
}

export interface ExerciseDetailsBottomSheetRef {
  open: () => void;
  close: () => void;
}

export const ExerciseDetailsBottomSheet = forwardRef<
  ExerciseDetailsBottomSheetRef,
  ExerciseDetailsBottomSheetProps
>(
  (
    {
      exercise,
      planWorkoutId,
      isCompleted = false,
      onCompletionChange,
      onExerciseCompleted,
    },
    ref,
  ) => {
    const { t } = useTranslation();
    const colors = useThemeColors();
    const [visible, setVisible] = useState(false);
    const [optimisticCompleted, setOptimisticCompleted] = useState(isCompleted);
    const toggleExerciseCompletion = useFitnessStore(
      (state) => state.togglePlanWorkoutExercise,
    );

    // Reset optimistic state when exercise changes or modal opens
    useEffect(() => {
      setOptimisticCompleted(isCompleted);
    }, [exercise?.exerciseId, isCompleted]);

    useImperativeHandle(ref, () => ({
      open: () => setVisible(true),
      close: () => setVisible(false),
    }));

    const handleToggleCompletion = async () => {
      if (!exercise || !planWorkoutId) return;

      // Optimistic update - immediately update UI
      const newCompletedState = !optimisticCompleted;
      setOptimisticCompleted(newCompletedState);

      try {
        await toggleExerciseCompletion(planWorkoutId, exercise.exerciseId);
        onCompletionChange?.();

        // If marking as completed (not incomplete), show toast and close modal
        if (newCompletedState) {
          showSuccessToast(
            t(
              "fitnessBuddy.exerciseDetails.exerciseCompleted",
              "Exercise Completed!",
            ),
            t(
              "fitnessBuddy.exerciseDetails.exerciseCompletedMessage",
              "Great job! Keep up the good work.",
            ),
          );
          setVisible(false); // Close the modal
          onExerciseCompleted?.();
        }
      } catch (error) {
        console.error("Failed to toggle exercise completion:", error);
        // Revert optimistic update on error
        setOptimisticCompleted(!newCompletedState);
      }
    };

    if (!exercise) return null;

    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <View
          className="flex-1"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setVisible(false)}
            className="flex-1"
          />
          <View
            className="rounded-t-3xl"
            style={{
              backgroundColor: colors.fitnessBuddy.background,
              height: SCREEN_HEIGHT * 0.9,
            }}
          >
            {/* Handle */}
            <View className="items-center py-3">
              <View
                className="h-1 w-12 rounded-full"
                style={{
                  backgroundColor: colors.fitnessBuddy.foreground + "30",
                }}
              />
            </View>

            {/* Header */}
            <View className="flex-row items-center justify-between px-5 pb-4">
              <Text
                className="flex-1 pr-3 text-2xl font-bold capitalize"
                style={{ color: colors.fitnessBuddy.foreground }}
              >
                {exercise.name}
              </Text>
              <TouchableOpacity
                onPress={() => setVisible(false)}
                className="h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: colors.fitnessBuddy.muted }}
              >
                <X size={20} color={colors.fitnessBuddy.foreground} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View
                className="px-5 pb-8"
                style={{ backgroundColor: colors.fitnessBuddy.background }}
              >
                {/* GIF Preview */}
                <View className="mb-5">
                  <ExerciseGifViewer
                    gifUrl={exercise.gifUrl}
                    exerciseName={exercise.name}
                  />
                </View>

                {/* Sets & Reps - redesigned */}
                {(exercise.sets || exercise.reps || exercise.restTime) && (
                  <View
                    className="mb-6 rounded-2xl p-4"
                    style={{ backgroundColor: colors.fitnessBuddy.card }}
                  >
                    {/* Header row with total sets and optional rest */}
                    <View className="mb-3 flex-row items-center justify-between">
                      <View className="flex-row items-center gap-2">
                        <Repeat size={16} color={colors.fitnessBuddy.primary} />
                        <Text
                          className="text-sm font-semibold"
                          style={{ color: colors.fitnessBuddy.foreground }}
                        >
                          {t("fitnessBuddy.workout.sets", "Sets")}
                        </Text>
                      </View>
                      <View className="flex-row items-center gap-2">
                        {typeof exercise.sets === "number" && (
                          <View
                            className="rounded-full px-2 py-1"
                            style={{
                              backgroundColor:
                                colors.fitnessBuddy.primary + "20",
                            }}
                          >
                            <Text
                              className="text-xs font-medium"
                              style={{ color: colors.fitnessBuddy.primary }}
                            >
                              {exercise.sets}
                            </Text>
                          </View>
                        )}
                        {exercise.restTime && (
                          <View
                            className="flex-row items-center gap-1 rounded-full px-2 py-1"
                            style={{
                              backgroundColor: colors.fitnessBuddy.muted,
                            }}
                          >
                            <Timer
                              size={12}
                              color={colors.fitnessBuddy.mutedForeground}
                            />
                            <Text
                              className="text-xs"
                              style={{
                                color: colors.fitnessBuddy.mutedForeground,
                              }}
                            >
                              {t("fitnessBuddy.exerciseDetails.rest")}{" "}
                              {t(
                                "fitnessBuddy.exerciseDetails.seconds",
                                "{{seconds}}s",
                                { seconds: exercise.restTime },
                              )}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>

                    {/* Per-set reps chips */}
                    {Array.isArray(exercise.reps) &&
                    exercise.reps.length > 0 ? (
                      <View className="flex-row flex-wrap gap-2">
                        {exercise.reps.map((repCount, idx) => (
                          <View
                            key={`${idx}-${repCount}`}
                            className="flex-row items-center gap-2 rounded-xl px-3 py-2"
                            style={{
                              backgroundColor: colors.fitnessBuddy.background,
                            }}
                          >
                            <Text
                              className="text-[11px] font-medium"
                              style={{
                                color: colors.fitnessBuddy.mutedForeground,
                              }}
                            >
                              {t(
                                "fitnessBuddy.exerciseDetails.setLabel",
                                "Set {{index}}",
                                { index: idx + 1 },
                              )}
                            </Text>
                            <Text
                              className="text-sm font-bold"
                              style={{ color: colors.fitnessBuddy.foreground }}
                            >
                              {repCount}x
                            </Text>
                          </View>
                        ))}
                      </View>
                    ) : (
                      typeof exercise.sets === "number" && (
                        <Text
                          className="text-xs"
                          style={{ color: colors.fitnessBuddy.mutedForeground }}
                        >
                          {t("fitnessBuddy.workout.sets", "Sets")}:{" "}
                          {exercise.sets}
                        </Text>
                      )
                    )}
                  </View>
                )}

                {/* Target Distance for cardio */}
                {exercise.targetKm && (
                  <View className="mb-5">
                    <ExerciseInfoRow
                      icon={TrendingUp}
                      label={t("fitnessBuddy.exerciseDetails.target")}
                      value={t(
                        "fitnessBuddy.exerciseDetails.kilometers",
                        "{{distance}} km",
                        { distance: exercise.targetKm },
                      )}
                    />
                  </View>
                )}

                {/* Equipment */}
                {exercise.equipments && exercise.equipments.length > 0 && (
                  <View className="mb-5">
                    <ExerciseInfoRow
                      icon={Package}
                      label={t("fitnessBuddy.exerciseDetails.equipment")}
                      value={exercise.equipments}
                    />
                  </View>
                )}

                {/* Body Parts */}

                <View className="mb-5">
                  <View className="flex-row items-center justify-between">
                    <View className="mr-3 flex-1">
                      <ExerciseInfoRow
                        icon={Dumbbell}
                        label={t("fitnessBuddy.exerciseDetails.bodyParts")}
                        value={exercise.bodyParts || []}
                      />
                    </View>
                    <ExerciseBodyDiagram exercise={exercise} />
                  </View>
                </View>

                {/* Muscle Groups */}
                {(exercise.targetMuscles?.length > 0 ||
                  exercise.secondaryMuscles?.length > 0) && (
                  <View className="mb-5">
                    <ExerciseMuscleGroups
                      targetMuscles={exercise.targetMuscles || []}
                      secondaryMuscles={exercise.secondaryMuscles || []}
                    />
                  </View>
                )}

                {/* Instructions */}
                {exercise.instructions && exercise.instructions.length > 0 && (
                  <View className="mb-5">
                    <ExerciseInstructions
                      instructions={exercise.instructions}
                    />
                  </View>
                )}

                {/* Tips */}
                {exercise.tips && exercise.tips.length > 0 && (
                  <View className="mb-5">
                    <ExerciseInstructions
                      instructions={exercise.tips}
                      title={t("fitnessBuddy.exerciseDetails.tips")}
                    />
                  </View>
                )}

                {/* Completion Button */}
                {planWorkoutId && (
                  <View className="mb-5">
                    <TouchableOpacity
                      className="flex-row items-center justify-center rounded-2xl py-4"
                      style={{
                        backgroundColor: optimisticCompleted
                          ? colors.success + "20"
                          : colors.fitnessBuddy.primary,
                      }}
                      onPress={handleToggleCompletion}
                      activeOpacity={0.8}
                    >
                      <CheckCircle2
                        size={20}
                        color={
                          optimisticCompleted
                            ? colors.success
                            : colors.fitnessBuddy.background
                        }
                      />
                      <Text
                        className="ml-2 text-base font-semibold"
                        style={{
                          color: optimisticCompleted
                            ? colors.success
                            : colors.fitnessBuddy.background,
                        }}
                      >
                        {optimisticCompleted
                          ? t(
                              "fitnessBuddy.exerciseDetails.markAsIncomplete",
                              "Mark as Incomplete",
                            )
                          : t(
                              "fitnessBuddy.exerciseDetails.markAsCompleted",
                              "Mark as Completed",
                            )}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  },
);

ExerciseDetailsBottomSheet.displayName = "ExerciseDetailsBottomSheet";
