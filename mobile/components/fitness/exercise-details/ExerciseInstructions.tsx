import React from "react";
import { View, Text } from "react-native";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";

interface ExerciseInstructionsProps {
  instructions: string[];
  title?: string;
}

export const ExerciseInstructions: React.FC<ExerciseInstructionsProps> = ({
  instructions,
  title,
}) => {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const resolvedTitle =
    title ?? t("fitnessBuddy.exerciseDetails.instructions", "Instructions");

  if (!instructions || instructions.length === 0) {
    return null;
  }

  return (
    <View>
      <Text
        className="mb-3 text-lg font-bold"
        style={{ color: colors.fitnessBuddy.foreground }}
      >
        {resolvedTitle}
      </Text>
      <View className="gap-3">
        {instructions.map((instruction, index) => (
          <View key={index} className="flex-row">
            <View className="mr-3 mt-1">
              <View
                className="h-6 w-6 items-center justify-center rounded-full"
                style={{ backgroundColor: colors.fitnessBuddy.primary + "20" }}
              >
                <Text
                  className="text-xs font-bold"
                  style={{ color: colors.fitnessBuddy.primary }}
                >
                  {index + 1}
                </Text>
              </View>
            </View>
            <Text
              className="flex-1 text-sm leading-6"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {instruction}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};
