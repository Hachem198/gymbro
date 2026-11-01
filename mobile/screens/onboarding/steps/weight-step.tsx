import React from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "../../../contexts/ThemeContext";
import { OnBoardingStep } from "../../../components/onboarding/OnboardingStep";
import { convertWeight } from "../utils";

interface WeightStepProps {
  weight: string;
  setWeight: (weight: string) => void;
  weightUnit: string;
  setWeightUnit: (unit: string) => void;
  onNext: () => void;
  onBack: () => void;
  currentStep: number;
  totalSteps: number;
}

export function WeightStep({
  weight,
  setWeight: onWeightChange,
  weightUnit,
  setWeightUnit: onWeightUnitChange,
  onNext,
  onBack,
  currentStep,
  totalSteps,
}: WeightStepProps) {
  const colors = useThemeColors();
  const { t } = useTranslation();

  const handleUnitToggle = (newUnit: string) => {
    if (newUnit !== weightUnit) {
      const convertedWeight = convertWeight(weight, weightUnit, newUnit);
      onWeightUnitChange?.(newUnit);
      onWeightChange?.(convertedWeight);
    }
  };

  const getCurrentWeight = () => {
    return parseInt(weight) || (weightUnit === "kg" ? 70 : 154);
  };

  const adjustWeight = (increment: number) => {
    const current = getCurrentWeight();
    const newWeight = Math.max(1, current + increment);
    onWeightChange?.(newWeight.toString());
  };

  const getIncrement = () => {
    return 1; // 1kg or 1lb steps
  };

  const formatWeight = (value: number) => {
    return `${value}`;
  };

  return (
    <OnBoardingStep>
      <OnBoardingStep.Progress total={totalSteps} current={currentStep} />

      <OnBoardingStep.Title>
        {t("gymbro.onboarding.weight.title")}
      </OnBoardingStep.Title>

      <OnBoardingStep.Content>
        <View className="flex-1 items-center justify-center px-6">
          {/* Unit Toggle */}
          <View
            className="mb-12 flex-row rounded-2xl p-1"
            style={{
              backgroundColor: colors.gymbro.card,
            }}
          >
            <TouchableOpacity
              className="flex-1 rounded-xl py-3"
              style={{
                backgroundColor:
                  weightUnit === "kg"
                    ? colors.gymbro.primary
                    : "transparent",
              }}
              onPress={() => handleUnitToggle("kg")}
            >
              <Text
                className="text-center text-base font-semibold"
                style={{
                  color:
                    weightUnit === "kg"
                      ? colors.gymbro.primaryForeground
                      : colors.textSecondary,
                }}
              >
                kg
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 rounded-xl py-3"
              style={{
                backgroundColor:
                  weightUnit === "lb"
                    ? colors.gymbro.primary
                    : "transparent",
              }}
              onPress={() => handleUnitToggle("lb")}
            >
              <Text
                className="text-center text-base font-semibold"
                style={{
                  color:
                    weightUnit === "lb"
                      ? colors.gymbro.primaryForeground
                      : colors.textSecondary,
                }}
              >
                lb
              </Text>
            </TouchableOpacity>
          </View>

          {/* Weight Controls */}
          <View className="w-full max-w-sm">
            <View className="flex-row items-center justify-between">
              <TouchableOpacity
                className="h-12 w-12 items-center justify-center rounded-full"
                style={{ backgroundColor: colors.gymbro.primary }}
                onPress={() => adjustWeight(-getIncrement())}
              >
                <Text
                  className="text-2xl font-light"
                  style={{ color: colors.gymbro.primaryForeground }}
                >
                  -
                </Text>
              </TouchableOpacity>

              <View className="flex-1 items-center px-4">
                <View className="items-center">
                  <Text
                    className="w-20 pb-2 text-center text-4xl font-light"
                    style={{
                      color: colors.gymbro.foreground,
                      borderBottomColor: colors.gymbro.primary,
                      borderBottomWidth: 2,
                    }}
                  >
                    {formatWeight(getCurrentWeight())}
                  </Text>
                  <Text
                    className="mt-2 text-base font-medium"
                    style={{ color: colors.gymbro.foreground }}
                  >
                    {weightUnit}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                className="h-12 w-12 items-center justify-center rounded-full"
                style={{ backgroundColor: colors.gymbro.primary }}
                onPress={() => adjustWeight(getIncrement())}
              >
                <Text
                  className="text-2xl font-light"
                  style={{ color: colors.gymbro.primaryForeground }}
                >
                  +
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </OnBoardingStep.Content>

      <OnBoardingStep.Actions
        onNext={onNext}
        onBack={onBack}
        isNextEnabled={!!weight}
        totalSteps={totalSteps}
        step={currentStep}
        nextLabel={t("gymbro.onboarding.next")}
        finishLabel={t("gymbro.onboarding.finish")}
      />
    </OnBoardingStep>
  );
}
