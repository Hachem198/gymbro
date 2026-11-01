import { Goal } from "@/lib/config/fitness";
import Activity from "lucide-react-native/dist/esm/icons/activity";
import Dumbbell from "lucide-react-native/dist/esm/icons/dumbbell";
import Heart from "lucide-react-native/dist/esm/icons/heart";
import Zap from "lucide-react-native/dist/esm/icons/zap";
import React from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "../../../contexts/ThemeContext";
import { OnBoardingStep } from "../../../components/onboarding/OnboardingStep";

interface GoalOption {
  id: Goal;
  title: string;
  Icon: React.ComponentType<{ size: number; color: string }>;
  description: string;
}

export function OverallGoalStep({
  overallGoal,
  setOverallGoal: onOverallGoalChange,
  onNext,
  onBack,
  currentStep,
  totalSteps,
}: {
  overallGoal: Goal;
  setOverallGoal: (overallGoal: Goal) => void;
  onNext: () => void;
  onBack: () => void;
  currentStep: number;
  totalSteps: number;
}) {
  const colors = useThemeColors();

  const goals: GoalOption[] = [
    {
      id: Goal.STRENGTH_TRAINING_FOR_MUSCLE_GAIN,
      title: "Strength Training",
      Icon: Dumbbell,
      description: "Build muscle and increase strength",
    },
    {
      id: Goal.HIGH_INTENSITY_INTERVAL_TRAINING_FOR_FAT_LOSS,
      title: "HIIT Training",
      Icon: Zap,
      description: "High-intensity fat burning workouts",
    },
    {
      id: Goal.CARDIO_EXERCISE_FOR_FAT_LOSS,
      title: "Cardio Fitness",
      Icon: Heart,
      description: "Improve cardiovascular health",
    },
    {
      id: Goal.FUNCTIONAL_TRAINING_FOR_OVERALL_FITNESS,
      title: "Functional Training",
      Icon: Activity,
      description: "Overall fitness and mobility",
    },
  ];
  const { t } = useTranslation();
  const handleOverallGoalSelect = (selectedOverallGoal: Goal) => {
    onOverallGoalChange?.(selectedOverallGoal);
  };

  return (
    <OnBoardingStep>
      <OnBoardingStep.Progress total={totalSteps} current={currentStep} />

      {/* Title */}
      <OnBoardingStep.Title>
        {t("fitnessBuddy.onboarding.goals.title")}
      </OnBoardingStep.Title>

      {/* Subtitle */}
      <View className="px-4 pt-2">
        <Text
          className="text-center text-base leading-6"
          style={{ color: colors.textSecondary }}
        >
          Choose your primary fitness goal to get personalized workout
          recommendations
        </Text>
      </View>

      {/* Goals Grid */}
      <OnBoardingStep.Content>
        <View className="px-4 pt-8">
          <View className="flex-row flex-wrap gap-4">
            {goals.map((goalOption) => {
              const isSelected = overallGoal === goalOption.id;

              return (
                <TouchableOpacity
                  key={goalOption.id}
                  className="flex-1 items-center rounded-2xl p-4"
                  style={{
                    minWidth: "45%",
                    backgroundColor: isSelected
                      ? colors.fitnessBuddy.primary + "15"
                      : colors.background,
                    borderWidth: 0,
                    outlineWidth: isSelected ? 1 : 0,
                    outlineColor: isSelected
                      ? colors.fitnessBuddy.primary
                      : undefined,
                  }}
                  onPress={() => handleOverallGoalSelect(goalOption.id)}
                  activeOpacity={0.7}
                >
                  {/* Icon Container */}
                  <View
                    className="mb-3 h-16 w-16 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: isSelected
                        ? colors.fitnessBuddy.primary
                        : colors.fitnessBuddy.primary + "20",
                    }}
                  >
                    <goalOption.Icon
                      size={32}
                      color={
                        isSelected ? "#FFFFFF" : colors.fitnessBuddy.primary
                      }
                    />
                  </View>

                  {/* Content */}
                  <View className="items-center">
                    <Text
                      className="text-center text-base font-semibold leading-5"
                      style={{
                        color: isSelected
                          ? colors.fitnessBuddy.primary
                          : colors.textPrimary,
                      }}
                    >
                      {goalOption.title}
                    </Text>
                    <Text
                      className="mt-2 text-center text-xs leading-4"
                      style={{ color: colors.textSecondary }}
                    >
                      {goalOption.description}
                    </Text>
                  </View>

                  {/* Selection Indicator */}
                  {isSelected && (
                    <View
                      className="absolute right-3 top-3 h-5 w-5 items-center justify-center rounded-full"
                      style={{ backgroundColor: colors.fitnessBuddy.primary }}
                    >
                      <View
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: "#FFFFFF" }}
                      />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </OnBoardingStep.Content>

      <OnBoardingStep.Actions
        onNext={onNext}
        onBack={onBack}
        isNextEnabled={!!overallGoal}
        totalSteps={totalSteps}
        step={currentStep}
        nextLabel={t("fitnessBuddy.onboarding.next")}
        finishLabel={t("fitnessBuddy.onboarding.finish")}
      />
    </OnBoardingStep>
  );
}
