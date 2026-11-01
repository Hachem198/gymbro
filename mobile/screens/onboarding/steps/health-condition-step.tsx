import React from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Platform } from "react-native";
import { useThemeColors } from "../../../contexts/ThemeContext";
import { OnBoardingStep } from "../../../components/onboarding/OnboardingStep";
import { KeyboardAwareInput } from "../../../components/shared";

export function HealthConditionStep({
  healthCondition,
  setHealthCondition: onHealthConditionChange,
  onNext,
  onBack,
  currentStep,
  totalSteps,
}: {
  healthCondition: string;
  setHealthCondition: (healthCondition: string) => void;
  onNext: () => void;
  onBack: () => void;
  currentStep: number;
  totalSteps: number;
}) {
  const colors = useThemeColors();
  const { t } = useTranslation();
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <OnBoardingStep>
        <OnBoardingStep.Progress total={totalSteps} current={currentStep} />
        {/* Title */}
        <OnBoardingStep.Title>
          {t("fitnessBuddy.onboarding.healthCondition.title")}
        </OnBoardingStep.Title>

        {/* Input Section */}
        <OnBoardingStep.Content>
          <KeyboardAwareInput
            className="mt-8 min-h-32 w-full rounded-2xl p-4 text-base leading-6"
            style={{
              color: colors.textPrimary,
              borderColor: colors.textSecondary + "40",
              backgroundColor: colors.background,
              borderWidth: 1,
            }}
            value={healthCondition}
            onChangeText={onHealthConditionChange}
            placeholder={t(
              "fitnessBuddy.onboarding.healthCondition.placeholder",
            )}
            placeholderTextColor={colors.textSecondary + "80"}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </OnBoardingStep.Content>

        {/* Helper text */}
        <OnBoardingStep.HelperText>
          {t("fitnessBuddy.onboarding.healthCondition.helperText")}
        </OnBoardingStep.HelperText>
        <OnBoardingStep.Actions
          onNext={onNext}
          onBack={onBack}
          isNextEnabled={true}
          totalSteps={totalSteps}
          step={currentStep}
          nextLabel={t("fitnessBuddy.onboarding.next")}
          finishLabel={t("fitnessBuddy.onboarding.finish")}
        />
      </OnBoardingStep>
    </KeyboardAvoidingView>
  );
}
