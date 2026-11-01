import React from "react";
import { View, Text } from "react-native";
import type { LucideIcon } from "lucide-react-native/dist/lucide-react-native";
import { useThemeColors } from "@/contexts/ThemeContext";

interface ExerciseMetricBadgeProps {
  icon: LucideIcon;
  label: string;
  value: string;
  variant?: "primary" | "secondary" | "muted";
}

export const ExerciseMetricBadge: React.FC<ExerciseMetricBadgeProps> = ({
  icon: Icon,
  label,
  value,
  variant = "primary",
}) => {
  const colors = useThemeColors();

  const getColors = () => {
    switch (variant) {
      case "primary":
        return {
          bg: colors.fitnessBuddy.primary + "20",
          text: colors.fitnessBuddy.primary,
        };
      case "secondary":
        return {
          bg: colors.fitnessBuddy.accent + "20",
          text: colors.fitnessBuddy.accent,
        };
      case "muted":
        return {
          bg: colors.fitnessBuddy.muted,
          text: colors.fitnessBuddy.mutedForeground,
        };
      default:
        return {
          bg: colors.fitnessBuddy.primary + "20",
          text: colors.fitnessBuddy.primary,
        };
    }
  };

  const badgeColors = getColors();

  return (
    <View
      className="flex-1 items-center rounded-xl p-4"
      style={{ backgroundColor: badgeColors.bg }}
    >
      <Icon size={24} color={badgeColors.text} />
      <Text
        className="mt-2 text-lg font-bold"
        style={{ color: badgeColors.text }}
      >
        {value}
      </Text>
      <Text
        className="mt-1 text-xs font-medium"
        style={{ color: badgeColors.text }}
      >
        {label}
      </Text>
    </View>
  );
};
