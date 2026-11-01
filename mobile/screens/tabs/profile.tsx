import { useThemeColors } from "@/contexts/ThemeContext";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

export const ProfileTab: React.FC = React.memo(() => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  useEffect(() => {
    console.log("Profile tab opened");
  }, []);

  return (
    <View
      className="flex-1 p-4 pb-24"
      style={{ backgroundColor: colors.fitnessBuddy.background }}
    >
      <Text
        className="text-3xl font-bold"
        style={{ color: colors.fitnessBuddy.foreground }}
      >
        {t("fitnessBuddy.tabs.profile", "Profile")}
      </Text>
    </View>
  );
});
