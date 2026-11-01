import React from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColors } from "../contexts/ThemeContext";
import { FitnessBuddyProvider } from "../contexts/fitness-context";
import { FitnessBuddyPageContent } from "./home-content";

export const FitnessBuddyPage: React.FC = () => {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <FitnessBuddyProvider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.fitnessBuddy.background,
        }}
      >
        <View
          style={{
            paddingTop: insets.top,
            height: insets.top + 56,
            backgroundColor: colors.fitnessBuddy.background,
            paddingHorizontal: 16,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: colors.fitnessBuddy.foreground,
              fontSize: 20,
              fontWeight: "700",
            }}
          >
            {t("fitnessBuddy.widget.title", "Fitness Buddy")}
          </Text>
        </View>
        <FitnessBuddyPageContent />
      </View>
    </FitnessBuddyProvider>
  );
};
