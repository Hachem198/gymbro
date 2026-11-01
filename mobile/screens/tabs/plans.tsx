import { useThemeColors } from "@/contexts/ThemeContext";
import { useFitnessBuddyContext } from "../../contexts/fitness-context";
import Sparkles from "lucide-react-native/dist/esm/icons/sparkles";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { PlanList, PlanDetailsModal } from "../../components/fitness";
import type { FitnessBuddyPlan } from "@/lib/types/fitness";

interface PlansTabProps {
  onGeneratePlanPress: () => void;
  onPlanPress?: (plan: FitnessBuddyPlan) => void;
  onExerciseCompleted?: () => void;
}

export const PlansTab: React.FC<PlansTabProps> = React.memo(
  ({ onGeneratePlanPress, onPlanPress, onExerciseCompleted }) => {
    const { t } = useTranslation();
    const colors = useThemeColors();
    const { plans, isGeneratingPlan } = useFitnessBuddyContext();

    // Modal state
    const [selectedPlan, setSelectedPlan] = useState<FitnessBuddyPlan | null>(
      null,
    );
    const [isModalVisible, setIsModalVisible] = useState(false);

    const handlePlanPress = (plan: FitnessBuddyPlan) => {
      setSelectedPlan(plan);
      setIsModalVisible(true);
      onPlanPress?.(plan);
    };

    const handleCloseModal = () => {
      setIsModalVisible(false);
      setSelectedPlan(null);
    };

    // Show loading state
    if (plans === undefined) {
      return (
        <View className="flex-1 px-6 py-8">
          <View className="flex-1 items-center justify-center">
            <Text
              className="text-base"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {t("fitnessBuddy.plans.loading")}
            </Text>
          </View>
        </View>
      );
    }

    // Show empty state if no plans
    if (plans?.length === 0) {
      return (
        <View className="flex-1 px-6 py-8">
          <View className="flex-1 items-center justify-center">
            {/* Empty State Icon */}
            <View
              className="mb-6 h-24 w-24 items-center justify-center rounded-full"
              style={{ backgroundColor: colors.fitnessBuddy.muted }}
            >
              <Sparkles size={40} color={colors.fitnessBuddy.mutedForeground} />
            </View>

            {/* Empty State Title */}
            {!isGeneratingPlan && (
              <>
                <Text
                  className="mb-2 text-center text-2xl font-bold"
                  style={{ color: colors.fitnessBuddy.foreground }}
                >
                  {t("fitnessBuddy.plans.emptyState.title")}
                </Text>

                {/* Empty State Description */}
                <Text
                  className="mb-8 text-center text-base leading-6"
                  style={{ color: colors.fitnessBuddy.mutedForeground }}
                >
                  {t("fitnessBuddy.plans.emptyState.description")}
                </Text>
            </>)}
           

            {/* Generate Plan Button */}
            <TouchableOpacity
              className="flex-row items-center rounded-3xl px-6 py-4"
              style={{
                backgroundColor: colors.fitnessBuddy.primary,
                opacity: isGeneratingPlan ? 0.6 : 1,
              }}
              onPress={onGeneratePlanPress}
              disabled={isGeneratingPlan}
              activeOpacity={0.8}
              accessible
              accessibilityRole="button"
              accessibilityLabel={`${t("fitnessBuddy.plans.generateButton.title")} ${t("fitnessBuddy.plans.generateButton.subtitle")}`}
            >
              {isGeneratingPlan ? (
                <ActivityIndicator
                  size="small"
                  color={colors.fitnessBuddy.foreground}
                  style={{ marginRight: 12 }}
                />
              ) : (
                <Sparkles
                  size={20}
                  color={colors.fitnessBuddy.foreground}
                  style={{ marginRight: 12 }}
                />
              )}
              <View className="flex-1">
                <Text
                  className="text-base font-semibold"
                  style={{ color: colors.fitnessBuddy.foreground }}
                >
                  {isGeneratingPlan
                    ? t(
                        "fitnessBuddy.planGenerator.generating.title",
                        "Generating Your Plan",
                      )
                    : t("fitnessBuddy.plans.generateButton.title")}
                </Text>
                <Text
                  className="text-sm opacity-80"
                  style={{ color: colors.fitnessBuddy.foreground }}
                >
                  {isGeneratingPlan
                    ? t(
                        "fitnessBuddy.planGenerator.generating.subtitle",
                        "AI is creating a personalized workout plan based on your preferences...",
                      )
                    : t("fitnessBuddy.plans.generateButton.subtitle")}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    // Show plans list
    return (
      <View className="flex-1">
        {/* Header with Generate Button */}
        <View className="mx-4 mb-4 flex-row items-center justify-between">
          <View className="mr-3 flex-1">
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {t("fitnessBuddy.plans.title")}
            </Text>
            <Text
              className="text-base"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {t("fitnessBuddy.plans.subtitle", { count: plans.length })}
            </Text>
          </View>
          <TouchableOpacity
            className="flex-row items-center rounded-2xl px-4 py-3"
            style={{
              backgroundColor: colors.fitnessBuddy.primary,
              opacity: isGeneratingPlan ? 0.6 : 1,
            }}
            onPress={onGeneratePlanPress}
            disabled={isGeneratingPlan}
            activeOpacity={0.8}
            accessible
            accessibilityRole="button"
            accessibilityLabel={`${t("fitnessBuddy.plans.generateButton.title")} ${t("fitnessBuddy.plans.generateButton.subtitle")}`}
          >
            {isGeneratingPlan ? (
              <ActivityIndicator
                size="small"
                color={colors.fitnessBuddy.foreground}
                style={{ marginRight: 8 }}
              />
            ) : (
              <Sparkles
                size={18}
                color={colors.fitnessBuddy.foreground}
                style={{ marginRight: 8 }}
              />
            )}
            <Text
              className="text-sm font-semibold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {isGeneratingPlan
                ? t("fitnessBuddy.planGenerator.generating.title", "Generating…")
                : t("fitnessBuddy.plans.generateButton.title")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Plans List */}
        <View className="flex-1 px-4">
          <PlanList plans={plans} onPlanPress={handlePlanPress} />
          <View className="h-24" />
        </View>

        {/* Plan Details Modal */}
        {isModalVisible && (
          <PlanDetailsModal
            visible={isModalVisible}
            plan={selectedPlan}
            onClose={handleCloseModal}
            onExerciseCompleted={onExerciseCompleted}
          />
        )}
      </View>
    );
  },
);
