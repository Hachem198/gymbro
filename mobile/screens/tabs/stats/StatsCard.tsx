import React from "react";
import { View, Text } from "react-native";
import type { LucideIcon } from "lucide-react-native/dist/lucide-react-native";
import { useThemeColors } from "@/contexts/ThemeContext";

interface StatsCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  unit?: string;
  iconColor?: string;
  subtitle?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  icon: Icon,
  label,
  value,
  unit,
  iconColor,
  subtitle,
}) => {
  const colors = useThemeColors();
  const displayIconColor = iconColor || colors.fitnessBuddy.primary;

  return (
    <View
      className="flex-1 rounded-2xl p-4"
      style={{
        backgroundColor: colors.fitnessBuddy.card,
        minWidth: 150,
      }}
    >
      <View className="mb-2 flex-row items-center">
        <View
          className="mr-2 rounded-xl p-2"
          style={{ backgroundColor: displayIconColor + "20" }}
        >
          <Icon size={18} color={displayIconColor} />
        </View>
        <Text
          className="text-xs font-medium"
          style={{ color: colors.fitnessBuddy.mutedForeground }}
        >
          {label}
        </Text>
      </View>

      <View className="flex-row items-baseline">
        <Text
          className="text-2xl font-bold"
          style={{ color: colors.fitnessBuddy.foreground }}
        >
          {value}
        </Text>
        {unit && (
          <Text
            className="ml-1 text-sm font-medium"
            style={{ color: colors.fitnessBuddy.mutedForeground }}
          >
            {unit}
          </Text>
        )}
      </View>

      {subtitle && (
        <Text
          className="mt-1 text-xs"
          style={{ color: colors.fitnessBuddy.mutedForeground }}
        >
          {subtitle}
        </Text>
      )}
    </View>
  );
};
