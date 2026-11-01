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
          bg: colors.gymbro.primary + "20",
          text: colors.gymbro.primary,
        };
      case "secondary":
        return {
          bg: colors.gymbro.accent + "20",
          text: colors.gymbro.accent,
        };
      case "muted":
        return {
          bg: colors.gymbro.muted,
          text: colors.gymbro.mutedForeground,
        };
      default:
        return {
          bg: colors.gymbro.primary + "20",
          text: colors.gymbro.primary,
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
