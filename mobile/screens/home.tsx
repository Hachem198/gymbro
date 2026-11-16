import React from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColors } from "../contexts/ThemeContext";
import { GymbroProvider } from "../contexts/fitness-context";
import { GymbroPageContent } from "./home-content";

export const GymbroPage: React.FC<{ onLogout: () => void }> = ({
  onLogout,
}) => {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <GymbroProvider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.gymbro.background,
        }}
      >
        <View
          style={{
            paddingTop: insets.top,
            height: insets.top + 56,
            backgroundColor: colors.gymbro.background,
            paddingHorizontal: 16,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: colors.gymbro.foreground,
              fontSize: 20,
              fontWeight: "700",
            }}
          >
            {t("gymbro.widget.title", "Gymbro")}
          </Text>
        </View>
        <GymbroPageContent onLogout={onLogout} />
      </View>
    </GymbroProvider>
  );
};
