import React from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { Icon } from "../ui/Icon";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import type { WorkoutFormData } from "../../lib/types/workout";
import type { DerivedMetrics } from "../../utils/computeDerivedWorkoutMetrics";

interface WorkoutConfirmationModalProps {
  visible: boolean;
  originalData: WorkoutFormData;
  computedData: DerivedMetrics;
  onConfirm: (useComputed: boolean) => void;
  onCancel: () => void;
}

export const WorkoutConfirmationModal: React.FC<
  WorkoutConfirmationModalProps
> = ({ visible, originalData, computedData, onConfirm, onCancel }) => {
  const colors = useThemeColors();
  const { t } = useTranslation();

  const hasComputedCalories =
    computedData.caloriesBurned && computedData.caloriesBurned > 0;
  const hasComputedSteps = computedData.steps && computedData.steps > 0;
  const hasComputedDistance = Boolean(
    computedData.distanceKm && computedData.distanceKm > 0,
  );
  const hasOriginalCalories =
    originalData.caloriesBurned && originalData.caloriesBurned > 0;
  const hasOriginalSteps = originalData.steps && originalData.steps > 0;
  const hasOriginalDistance = Boolean(
    originalData.distanceKm && originalData.distanceKm > 0,
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View className="flex-1 items-center justify-center bg-black/50 px-6">
        <View
          className="w-full max-w-sm rounded-2xl p-6"
          style={{ backgroundColor: colors.fitnessBuddy.card }}
        >
          {/* Header */}
          <View className="mb-4">
            <View className="flex-row items-start justify-between">
              <View className="flex-1">
                <Text
                  className="mb-2 text-xl font-bold"
                  style={{ color: colors.fitnessBuddy.foreground }}
                >
                  {t("fitnessBuddy.confirmation.title", "Review Workout Data")}
                </Text>
                <Text
                  className="text-base"
                  style={{ color: colors.fitnessBuddy.mutedForeground }}
                >
                  {t(
                    "fitnessBuddy.confirmation.subtitle",
                    "We have automatically computed these approximate values for you:",
                  )}
                </Text>
              </View>
              <TouchableOpacity
                onPress={onCancel}
                className="ml-4 p-2"
                activeOpacity={0.7}
                accessible
                accessibilityRole="button"
                accessibilityLabel={t("common.close", "Close")}
              >
                <Icon name="close"
                  size={24}
                  color={colors.fitnessBuddy.mutedForeground}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Computed Data Display */}
          <View className="mb-6">
            {!!hasComputedCalories && !hasOriginalCalories && (
              <View
                className="mb-3 flex-row items-center rounded-lg p-3"
                style={{ backgroundColor: colors.fitnessBuddy.background }}
              >
                <Icon name="flame" size={20} color="#10b981" />
                <View className="ml-3 flex-1">
                  <Text
                    className="text-sm font-medium"
                    style={{ color: colors.fitnessBuddy.foreground }}
                  >
                    {t(
                      "fitnessBuddy.confirmation.computedCalories",
                      "Calories",
                    )}
                  </Text>
                  <Text
                    className="text-lg font-bold"
                    style={{ color: "#10b981" }}
                  >
                    {`${computedData.caloriesBurned || 0} kcal`}
                  </Text>
                </View>
              </View>
            )}

            {!!hasComputedSteps && !hasOriginalSteps && (
              <View
                className="mb-3 flex-row items-center rounded-lg p-3"
                style={{ backgroundColor: colors.fitnessBuddy.background }}
              >
                <Icon name="footsteps" size={20} color="#3b82f6" />
                <View className="ml-3 flex-1">
                  <Text
                    className="text-sm font-medium"
                    style={{ color: colors.fitnessBuddy.foreground }}
                  >
                    {t("fitnessBuddy.confirmation.computedSteps", "Steps")}
                  </Text>
                  <Text
                    className="text-lg font-bold"
                    style={{ color: "#3b82f6" }}
                  >
                    {`${computedData.steps || "0"}`}
                  </Text>
                </View>
              </View>
            )}

            {!!hasComputedDistance && !hasOriginalDistance && (
              <View
                className="mb-3 flex-row items-center rounded-lg p-3"
                style={{ backgroundColor: colors.fitnessBuddy.background }}
              >
                <Icon name="location" size={20} color="#f59e0b" />
                <View className="ml-3 flex-1">
                  <Text
                    className="text-sm font-medium"
                    style={{ color: colors.fitnessBuddy.foreground }}
                  >
                    {t(
                      "fitnessBuddy.confirmation.computedDistance",
                      "Distance",
                    )}
                  </Text>
                  <Text
                    className="text-lg font-bold"
                    style={{ color: "#f59e0b" }}
                  >
                    {`${computedData.distanceKm || 0} km`}
                  </Text>
                </View>
              </View>
            )}

            {!hasComputedCalories &&
              !hasComputedSteps &&
              !hasComputedDistance && (
                <View className="rounded-lg bg-gray-50 p-3">
                  <Text
                    className="text-sm"
                    style={{ color: colors.fitnessBuddy.mutedForeground }}
                  >
                    {t(
                      "fitnessBuddy.confirmation.noComputedData",
                      "No additional data was computed for this workout.",
                    )}
                  </Text>
                </View>
              )}
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 rounded-lg p-4"
              style={{
                borderColor: colors.fitnessBuddy.border,
              }}
              onPress={() => onConfirm(false)}
              activeOpacity={0.7}
            >
              <Text
                className="text-center text-base font-semibold"
                style={{ color: colors.fitnessBuddy.foreground }}
              >
                {t("fitnessBuddy.confirmation.saveWithout", "Save Without")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-1 rounded-lg p-4"
              style={{ backgroundColor: colors.fitnessBuddy.primary }}
              onPress={() => onConfirm(true)}
              activeOpacity={0.7}
            >
              <Text
                className="text-center text-base font-semibold"
                style={{ color: colors.fitnessBuddy.primaryForeground }}
              >
                {t("fitnessBuddy.confirmation.saveWith", "Save With Data")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
