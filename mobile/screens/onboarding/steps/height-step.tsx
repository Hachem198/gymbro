import React from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "../../../contexts/ThemeContext";
import { OnBoardingStep } from "../../../components/onboarding/OnboardingStep";
import { convertHeight } from "../utils";

interface HeightStepProps {
  height: string;
  setHeight: (height: string) => void;
  heightUnit: string;
  setHeightUnit: (unit: string) => void;
  onNext: () => void;
  onBack: () => void;
  currentStep: number;
  totalSteps: number;
}

export function HeightStep({
  height,
  setHeight: onHeightChange,
  heightUnit,
  setHeightUnit: onHeightUnitChange,
  onNext,
  onBack,
  currentStep,
  totalSteps,
}: HeightStepProps) {
  const colors = useThemeColors();
  const { t } = useTranslation();

  const handleUnitToggle = (newUnit: string) => {
    if (newUnit !== heightUnit) {
      const convertedHeight = convertHeight(height, heightUnit, newUnit);
      onHeightUnitChange?.(newUnit);
      onHeightChange?.(convertedHeight);
    }
  };

  const getCurrentHeight = () => {
    return parseInt(height) || (heightUnit === "cm" ? 170 : 66);
  };

  const adjustHeight = (increment: number) => {
    const current = getCurrentHeight();
    const newHeight = Math.max(0, current + increment);
    onHeightChange?.(newHeight.toString());
  };

  const getIncrement = () => {
    return heightUnit === "cm" ? 1 : 1; // 1cm or 1 inch steps
  };

  const formatHeight = (value: number) => {
    if (heightUnit === "ft") {
      const feet = Math.floor(value / 12);
      const inches = value % 12;
      return `${feet}'${inches}"`;
    }
    return `${value}cm`;
  };

  return (
    <OnBoardingStep>
      <OnBoardingStep.Progress total={totalSteps} current={currentStep} />

      <OnBoardingStep.Title>
        {t("fitnessBuddy.onboarding.height.title")}
      </OnBoardingStep.Title>

      <OnBoardingStep.Content>
        <View className="flex-1 items-center justify-center px-6">
          {/* Unit Toggle */}
          <View
            className="mb-12 flex-row rounded-2xl p-1"
            style={{
              backgroundColor: colors.fitnessBuddy.card,
            }}
          >
            <TouchableOpacity
              className="flex-1 rounded-xl py-3"
              style={{
                backgroundColor:
                  heightUnit === "cm"
                    ? colors.fitnessBuddy.primary
                    : "transparent",
              }}
              onPress={() => handleUnitToggle("cm")}
            >
              <Text
                className="text-center text-base font-semibold"
                style={{
                  color:
                    heightUnit === "cm"
                      ? colors.fitnessBuddy.primaryForeground
                      : colors.textSecondary,
                }}
              >
                cm
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 rounded-xl py-3"
              style={{
                backgroundColor:
                  heightUnit === "ft"
                    ? colors.fitnessBuddy.primary
                    : "transparent",
              }}
              onPress={() => handleUnitToggle("ft")}
            >
              <Text
                className="text-center text-base font-semibold"
                style={{
                  color:
                    heightUnit === "ft"
                      ? colors.fitnessBuddy.primaryForeground
                      : colors.textSecondary,
                }}
              >
                ft/in
              </Text>
            </TouchableOpacity>
          </View>

          {/* Height Controls */}
          <View className="w-full max-w-sm">
            <View className="flex-row items-center justify-between">
              <TouchableOpacity
                className="h-12 w-12 items-center justify-center rounded-full"
                style={{ backgroundColor: colors.fitnessBuddy.primary }}
                onPress={() => adjustHeight(-getIncrement())}
              >
                <Text
                  className="text-2xl font-light"
                  style={{ color: colors.fitnessBuddy.primaryForeground }}
                >
                  -
                </Text>
              </TouchableOpacity>

              <View className="flex-1 items-center px-4">
                <Text
                  className="text-4xl font-light"
                  style={{ color: colors.fitnessBuddy.foreground }}
                >
                  {formatHeight(getCurrentHeight())}
                </Text>
              </View>

              <TouchableOpacity
                className="h-12 w-12 items-center justify-center rounded-full"
                style={{ backgroundColor: colors.fitnessBuddy.primary }}
                onPress={() => adjustHeight(getIncrement())}
              >
                <Text
                  className="text-2xl font-light"
                  style={{ color: colors.fitnessBuddy.primaryForeground }}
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
        isNextEnabled={!!height}
        totalSteps={totalSteps}
        step={currentStep}
        nextLabel={t("fitnessBuddy.onboarding.next")}
        finishLabel={t("fitnessBuddy.onboarding.finish")}
      />
    </OnBoardingStep>
  );
}
