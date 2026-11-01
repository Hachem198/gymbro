import React from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "../../../contexts/ThemeContext";

export function WelcomeStep({ onNext }: { onNext: () => void }) {
  const colors = useThemeColors();
  const { t } = useTranslation();
  return (
    <View
      className="flex-1 items-center justify-center px-6"
      style={{ backgroundColor: colors.background }}
    >
      {/* Illustration / Logo */}
      <View className="mb-5"></View>

      {/* Title */}
      <Text
        className="mb-4 text-center text-4xl font-bold"
        style={{ color: colors.textPrimary }}
      >
        {t("fitnessBuddy.onboarding.welcome.title")}
      </Text>

      {/* Subtitle */}
      <Text
        className="mb-15 text-center text-base opacity-80"
        style={{ color: colors.textSecondary }}
      >
        {t("fitnessBuddy.onboarding.welcome.subtitle")}
      </Text>

      {/* Start Button */}
      <TouchableOpacity
        className="mt-12 rounded-full px-8 py-4"
        style={{ backgroundColor: colors.accent }}
        onPress={onNext}
        activeOpacity={0.85}
      >
        <Text
          className="text-lg font-semibold"
          style={{ color: colors.textPrimary }}
        >
          {t("fitnessBuddy.onboarding.welcome.startButton")}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
