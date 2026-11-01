import { useThemeColors } from "@/contexts/ThemeContext";
import { useGymbroContext } from "../../contexts/fitness-context";
import Sparkles from "lucide-react-native/dist/esm/icons/sparkles";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { PlanList, PlanDetailsModal } from "../../components/fitness";
import type { GymbroPlan } from "@/lib/types/fitness";

interface PlansTabProps {
  onGeneratePlanPress: () => void;
  onPlanPress?: (plan: GymbroPlan) => void;
  onExerciseCompleted?: () => void;
}

export const PlansTab: React.FC<PlansTabProps> = React.memo(
  ({ onGeneratePlanPress, onPlanPress, onExerciseCompleted }) => {
    const { t } = useTranslation();
    const colors = useThemeColors();
    const { plans, isGeneratingPlan } = useGymbroContext();

    // Modal state
    const [selectedPlan, setSelectedPlan] = useState<GymbroPlan | null>(
      null,
    );
    const [isModalVisible, setIsModalVisible] = useState(false);

    const handlePlanPress = (plan: GymbroPlan) => {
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
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {t("gymbro.plans.loading")}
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
              style={{ backgroundColor: colors.gymbro.muted }}
            >
              <Sparkles size={40} color={colors.gymbro.mutedForeground} />
            </View>

            {/* Empty State Title */}
            {!isGeneratingPlan && (
              <>
                <Text
                  className="mb-2 text-center text-2xl font-bold"
                  style={{ color: colors.gymbro.foreground }}
                >
                  {t("gymbro.plans.emptyState.title")}
                </Text>

                {/* Empty State Description */}
                <Text
                  className="mb-8 text-center text-base leading-6"
                  style={{ color: colors.gymbro.mutedForeground }}
                >
                  {t("gymbro.plans.emptyState.description")}
                </Text>
            </>)}
           

            {/* Generate Plan Button */}
            <TouchableOpacity
              className="flex-row items-center rounded-3xl px-6 py-4"
              style={{
                backgroundColor: colors.gymbro.primary,
                opacity: isGeneratingPlan ? 0.6 : 1,
              }}
              onPress={onGeneratePlanPress}
              disabled={isGeneratingPlan}
              activeOpacity={0.8}
              accessible
              accessibilityRole="button"
              accessibilityLabel={`${t("gymbro.plans.generateButton.title")} ${t("gymbro.plans.generateButton.subtitle")}`}
            >
              {isGeneratingPlan ? (
                <ActivityIndicator
                  size="small"
                  color={colors.gymbro.foreground}
                  style={{ marginRight: 12 }}
                />
              ) : (
                <Sparkles
                  size={20}
                  color={colors.gymbro.foreground}
                  style={{ marginRight: 12 }}
                />
              )}
              <View className="flex-1">
                <Text
                  className="text-base font-semibold"
                  style={{ color: colors.gymbro.foreground }}
                >
                  {isGeneratingPlan
                    ? t(
                        "gymbro.planGenerator.generating.title",
                        "Generating Your Plan",
                      )
                    : t("gymbro.plans.generateButton.title")}
                </Text>
                <Text
                  className="text-sm opacity-80"
                  style={{ color: colors.gymbro.foreground }}
                >
                  {isGeneratingPlan
                    ? t(
                        "gymbro.planGenerator.generating.subtitle",
                        "AI is creating a personalized workout plan based on your preferences...",
                      )
                    : t("gymbro.plans.generateButton.subtitle")}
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
              style={{ color: colors.gymbro.foreground }}
            >
              {t("gymbro.plans.title")}
            </Text>
            <Text
              className="text-base"
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {t("gymbro.plans.subtitle", { count: plans.length })}
            </Text>
          </View>
          <TouchableOpacity
            className="flex-row items-center rounded-2xl px-4 py-3"
            style={{
              backgroundColor: colors.gymbro.primary,
              opacity: isGeneratingPlan ? 0.6 : 1,
            }}
            onPress={onGeneratePlanPress}
            disabled={isGeneratingPlan}
            activeOpacity={0.8}
            accessible
            accessibilityRole="button"
            accessibilityLabel={`${t("gymbro.plans.generateButton.title")} ${t("gymbro.plans.generateButton.subtitle")}`}
          >
            {isGeneratingPlan ? (
              <ActivityIndicator
                size="small"
                color={colors.gymbro.foreground}
                style={{ marginRight: 8 }}
              />
            ) : (
              <Sparkles
                size={18}
                color={colors.gymbro.foreground}
                style={{ marginRight: 8 }}
              />
            )}
            <Text
              className="text-sm font-semibold"
              style={{ color: colors.gymbro.foreground }}
            >
              {isGeneratingPlan
                ? t("gymbro.planGenerator.generating.title", "Generating…")
                : t("gymbro.plans.generateButton.title")}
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
