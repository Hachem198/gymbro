import LottieView from "lottie-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColors } from "../../../contexts/ThemeContext";
import exerciseAnimation from "../../../lotties/4Msxx3rsHh.json";

export function WelcomeStep({ onNext }: { onNext: () => void }) {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 items-center px-6"
      style={{
        backgroundColor: colors.background,
        paddingTop: insets.top + 16,
        paddingBottom: Math.max(insets.bottom, 16) + 12,
      }}
    >
      <View className="w-full flex-1 items-center justify-center">
        <View
          className="w-full"
          style={{ aspectRatio: 495 / 380, maxHeight: 280 }}
        >
          <LottieView
            source={exerciseAnimation}
            autoPlay
            loop
            resizeMode="contain"
            style={{ width: "100%", height: "100%" }}
            onAnimationLoaded={() => console.log("Welcome lottie loaded")}
            onAnimationFailure={(error) =>
              console.error("Welcome lottie failed", error)
            }
          />
        </View>

        <Text
          className="mb-3 mt-4 text-center text-4xl font-bold"
          style={{ color: colors.textPrimary }}
        >
          {t("gymbro.onboarding.welcome.title")}
        </Text>

        <Text
          className="text-center text-base opacity-80"
          style={{ color: colors.textSecondary }}
        >
          {t("gymbro.onboarding.welcome.subtitle")}
        </Text>
      </View>

      <Text
        className="mb-4 text-center text-2xl font-bold"
        style={{ color: colors.textPrimary }}
      >
        {t("gymbro.onboarding.welcome.readyToTrain")}
      </Text>

      <TouchableOpacity
        className="rounded-full px-8 py-4"
        style={{ backgroundColor: colors.gymbro.primary }}
        onPress={onNext}
        activeOpacity={0.85}
      >
        <Text
          className="text-lg font-semibold"
          style={{ color: colors.gymbro.primaryForeground }}
        >
          {t("gymbro.onboarding.welcome.startButton")}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
