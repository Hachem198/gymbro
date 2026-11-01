import React from "react";
import { View, Text } from "react-native";
import { useThemeColors } from "@/contexts/ThemeContext";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  color?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  color,
}) => {
  const colors = useThemeColors();

  return (
    <View
      className="flex-1 rounded-3xl p-4"
      style={{
        backgroundColor: colors.gymbro.card,
        minHeight: 100,
      }}
    >
      <View className="mb-2 flex-row items-center justify-between">
        <Text
          className="text-sm font-medium"
          style={{ color: colors.gymbro.mutedForeground }}
        >
          {title}
        </Text>
        {icon && (
          <View>{icon}</View>
        )}
      </View>

      <Text
        className="mb-1 text-2xl font-bold"
        style={{ color: colors.gymbro.foreground }}
      >
        {value}
      </Text>

      {subtitle && (
        <Text
          className="text-xs"
          style={{ color: colors.gymbro.mutedForeground }}
        >
          {subtitle}
        </Text>
      )}
    </View>
  );
};
