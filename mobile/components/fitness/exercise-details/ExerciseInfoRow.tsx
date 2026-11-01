import React from "react";
import { View, Text } from "react-native";
import type { LucideIcon } from "lucide-react-native/dist/lucide-react-native";
import { useThemeColors } from "@/contexts/ThemeContext";

interface ExerciseInfoRowProps {
  icon: LucideIcon;
  label: string;
  value: string | string[];
}

export const ExerciseInfoRow: React.FC<ExerciseInfoRowProps> = ({
  icon: Icon,
  label,
  value,
}) => {
  const colors = useThemeColors();

  const renderValue = () => {
    if (Array.isArray(value)) {
      return value.join(", ");
    }
    return value;
  };

  return (
    <View
      className="flex-row items-start rounded-xl p-4"
      style={{ backgroundColor: colors.fitnessBuddy.card }}
    >
      <View
        className="mr-3 h-10 w-10 items-center justify-center rounded-full"
        style={{ backgroundColor: colors.fitnessBuddy.primary + "15" }}
      >
        <Icon size={20} color={colors.fitnessBuddy.primary} />
      </View>
      <View className="flex-1">
        <Text
          className="mb-1 text-xs font-medium"
          style={{ color: colors.fitnessBuddy.mutedForeground }}
        >
          {label}
        </Text>
        <Text
          className="text-sm font-semibold capitalize"
          style={{ color: colors.fitnessBuddy.foreground }}
        >
          {renderValue()}
        </Text>
      </View>
    </View>
  );
};
