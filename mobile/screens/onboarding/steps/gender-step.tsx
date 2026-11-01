import { Gender } from "@/lib/config/fitness";
import Mars from "lucide-react-native/dist/esm/icons/mars";
import Venus from "lucide-react-native/dist/esm/icons/venus";
import React from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "../../../contexts/ThemeContext";
import { OnBoardingStep } from "../../../components/onboarding/OnboardingStep";

const genders = [
  { id: Gender.MALE, title: "Male", Icon: Mars },
  { id: Gender.FEMALE, title: "Female", Icon: Venus },
];

export function GenderStep({
  gender,
  setGender: onGenderChange,
  onNext,
  onBack,
  currentStep,
  totalSteps,
}: {
  gender: Gender;
  setGender: (gender: Gender) => void;
  onNext: () => void;
  onBack?: () => void;
  currentStep: number;
  totalSteps: number;
}) {
  const colors = useThemeColors();
  const { t } = useTranslation();

  const handleGenderSelect = (selectedGender: Gender) => {
    onGenderChange?.(selectedGender);
  };

  return (
    <OnBoardingStep>
      <OnBoardingStep.Progress total={totalSteps} current={currentStep} />

      <OnBoardingStep.Title>
        {t("fitnessBuddy.onboarding.gender.title")}
      </OnBoardingStep.Title>

      <OnBoardingStep.Content>
        <View className="mt-20 flex-1 ">
          {/* Gender selection options */}
          <View className="space-y-4">
            {genders.map((genderOption) => (
              <TouchableOpacity
                key={genderOption.id}
                onPress={() => handleGenderSelect(genderOption.id)}
                className="mb-4"
              >
                <View
                  className="flex-row items-center rounded-3xl px-6
                  py-5"
                  style={{
                    borderWidth: gender === genderOption.id ? 1 : 0,
                    borderColor: colors.fitnessBuddy.foreground,
                    backgroundColor:
                      gender === genderOption.id
                        ? colors.fitnessBuddy.primary
                        : colors.fitnessBuddy.card,
                  }}
                >
                  {/* Icon container */}
                  <View className="mr-2 h-10 w-10 items-center justify-center rounded-full">
                    <genderOption.Icon
                      size={24}
                      color={
                        gender === genderOption.id
                          ? colors.fitnessBuddy.secondaryForeground
                          : colors.fitnessBuddy.foreground
                      }
                    />
                  </View>

                  {/* Text */}
                  <Text
                    className="text-lg"
                    style={{
                      color:
                        gender === genderOption.id
                          ? colors.fitnessBuddy.secondaryForeground
                          : colors.fitnessBuddy.foreground,
                      fontWeight: gender === genderOption.id ? "600" : "400",
                    }}
                  >
                    {genderOption.title}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </OnBoardingStep.Content>

      <OnBoardingStep.Actions
        onNext={onNext}
        onBack={onBack}
        isNextEnabled={!!gender}
        totalSteps={totalSteps}
        step={currentStep}
        nextLabel={t("fitnessBuddy.onboarding.next")}
        finishLabel={t("fitnessBuddy.onboarding.finish")}
      />
    </OnBoardingStep>
  );
}
