import React, { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "../../../contexts/ThemeContext";
import { OnBoardingStep } from "../../../components/onboarding/OnboardingStep";
import {
  DatePickerBottomSheet,
  type DatePickerBottomSheetRef,
} from "../../../components/ui/DatePickerBottomSheet";

interface BirthYearStepProps {
  yearOfBirth: string;
  setYearOfBirth: (yearOfBirth: string) => void;
  onNext: () => void;
  onBack: () => void;
  currentStep: number;
  totalSteps: number;
}

export function BirthYearStep({
  yearOfBirth,
  setYearOfBirth: onYearOfBirthChange,
  onNext,
  onBack,
  currentStep,
  totalSteps,
}: BirthYearStepProps) {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const datePickerRef = useRef<DatePickerBottomSheetRef>(null);

  const getCurrentDate = () => {
    const year = parseInt(yearOfBirth) || new Date().getFullYear() - 25;
    return new Date(year, 0, 1); // January 1st of the birth year
  };

  const handleDateSelect = (date: Date) => {
    const year = date.getFullYear();
    onYearOfBirthChange?.(year.toString());
  };

  const currentYear = new Date().getFullYear();
  const minimumDate = new Date(1900, 0, 1);
  const maximumDate = new Date(currentYear - 13, 11, 31); // 13 years ago

  const formatYear = (value: number) => {
    return `${value}`;
  };

  const getCurrentYear = () => {
    return parseInt(yearOfBirth) || new Date().getFullYear() - 25;
  };

  return (
    <OnBoardingStep>
      <OnBoardingStep.Progress total={totalSteps} current={currentStep} />

      <OnBoardingStep.Title>
        {t("fitnessBuddy.onboarding.birthYear.title")}
      </OnBoardingStep.Title>

      <OnBoardingStep.Content>
        <View className="flex-1 items-center justify-center px-6">
          {/* Birth Year Display and Select Button */}
          <View className="w-full max-w-sm">
            <TouchableOpacity
              onPress={() =>
                datePickerRef.current?.open({ value: getCurrentDate() })
              }
              className="items-center rounded-3xl p-8"
              style={{}}
              activeOpacity={0.7}
            >
              <View className="items-center">
                {/* Year of Birth Label */}
                <Text
                  className="mb-4 text-sm font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  {t("fitnessBuddy.onboarding.birthYear.yearOfBirth")}
                </Text>

                {/* Year Display */}
                <View className="mb-4">
                  <Text
                    className="text-6xl font-light"
                    style={{
                      color: colors.fitnessBuddy.foreground,
                    }}
                  >
                    {formatYear(getCurrentYear())}
                  </Text>
                </View>

                {/* Tap to Change Hint */}
                <View className="mt-4 flex-row items-center">
                  <Text
                    className="text-sm font-medium"
                    style={{ color: colors.textSecondary }}
                  >
                    {t("fitnessBuddy.onboarding.birthYear.tapToChange")}
                  </Text>
                  <View className="ml-2 flex-row space-x-1">
                    <View
                      className="h-1 w-1 rounded-full"
                      style={{
                        backgroundColor: colors.fitnessBuddy.primary + "60",
                      }}
                    />
                    <View
                      className="h-1 w-1 rounded-full"
                      style={{
                        backgroundColor: colors.fitnessBuddy.primary + "40",
                      }}
                    />
                    <View
                      className="h-1 w-1 rounded-full"
                      style={{
                        backgroundColor: colors.fitnessBuddy.primary + "20",
                      }}
                    />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          </View>

          {/* Helper text */}
          <OnBoardingStep.HelperText>
            {t("fitnessBuddy.onboarding.birthYear.helperText")}
          </OnBoardingStep.HelperText>
        </View>
      </OnBoardingStep.Content>

      <OnBoardingStep.Actions
        onNext={onNext}
        onBack={onBack}
        isNextEnabled={!!yearOfBirth && parseInt(yearOfBirth) >= 1900}
        totalSteps={totalSteps}
        step={currentStep}
        nextLabel={t("fitnessBuddy.onboarding.next")}
        finishLabel={t("fitnessBuddy.onboarding.finish")}
      />

      <DatePickerBottomSheet
        ref={datePickerRef}
        title={t("fitnessBuddy.onboarding.birthYear.selectYear")}
        mode="date"
        value={getCurrentDate()}
        minimumDate={minimumDate}
        maximumDate={maximumDate}
        onApply={handleDateSelect}
        cancelLabel={t("fitnessBuddy.onboarding.birthYear.cancel")}
        applyLabel={t("fitnessBuddy.onboarding.birthYear.apply")}
      />
    </OnBoardingStep>
  );
}
