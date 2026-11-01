import React from "react";
import { View, Text } from "react-native";
import type { LucideIcon } from "lucide-react-native/dist/lucide-react-native";
import { useThemeColors } from "@/contexts/ThemeContext";

interface MetricCardProps {
  icon: LucideIcon;
  value: string;
  label: string;
  backgroundColor?: string;
  iconColor?: string;
  valueColor?: string;
  labelColor?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  icon: Icon,
  value,
  label,
  backgroundColor,
  iconColor,
  valueColor,
  labelColor,
}) => {
  const colors = useThemeColors();

  const defaultBackgroundColor =
    backgroundColor || colors.gymbro.primary + "08";
  const defaultIconColor = iconColor || colors.gymbro.primary;
  const defaultValueColor = valueColor || colors.gymbro.foreground;
  const defaultLabelColor = labelColor || colors.gymbro.mutedForeground;

  return (
    <View
      className="flex-1 items-center rounded-xl p-2"
      style={{ backgroundColor: defaultBackgroundColor }}
    >
      <Icon size={14} color={defaultIconColor} />
      <Text
        className="mt-1 text-center text-sm font-bold"
        style={{ color: defaultValueColor }}
      >
        {value}
      </Text>
      <Text
        className="text-center text-xs"
        style={{ color: defaultLabelColor }}
      >
        {label}
      </Text>
    </View>
  );
};
