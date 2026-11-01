import React from "react";
import { View, Text } from "react-native";
import { useThemeColors } from "@/contexts/ThemeContext";
import type { LucideIcon } from "lucide-react-native/dist/lucide-react-native";

interface MacroProgressBarProps {
  label: string;
  current: number;
  target: number;
  unit: string;
  color: string;
  icon?: LucideIcon;
}

export const MacroProgressBar: React.FC<MacroProgressBarProps> = ({
  label,
  current,
  target,
  unit,
  color,
  icon,
}) => {
  const colors = useThemeColors();
  const percentage = Math.min((current / target) * 100, 100);

  return (
    <View className="mb-4">
      <View className="mb-2 flex-row items-center justify-between">
        <View className="flex-row items-center">
          {icon && (
            <View className="mr-2">
              {React.createElement(icon, {
                size: 16,
                color: color,
              })}
            </View>
          )}
          <Text
            className="text-sm font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {label}
          </Text>
        </View>
        <Text
          className="text-sm font-bold"
          style={{ color: colors.fitnessBuddy.foreground }}
        >
          {current.toFixed(0)} / {target.toFixed(0)} {unit}
        </Text>
      </View>

      <View
        className="h-2 rounded-full"
        style={{ backgroundColor: colors.fitnessBuddy.muted }}
      >
        <View
          className="h-2 rounded-full"
          style={{
            backgroundColor: color,
            width: `${percentage}%`,
          }}
        />
      </View>

      <Text
        className="mt-1 text-xs"
        style={{ color: colors.fitnessBuddy.mutedForeground }}
      >
        {percentage.toFixed(0)}% of daily target
      </Text>
    </View>
  );
};
