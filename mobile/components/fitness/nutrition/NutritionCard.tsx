import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import ChevronRight from "lucide-react-native/dist/esm/icons/chevron-right";
import { useThemeColors } from "@/contexts/ThemeContext";

interface NutritionCardProps {
  title: string;
  value: number;
  unit: string;
  icon: React.ComponentType<{ size: number; color: string }>;
  color: string;
  onPress?: () => void;
  subtitle?: string;
}

export const NutritionCard: React.FC<NutritionCardProps> = ({
  title,
  value,
  unit,
  icon,
  color,
  onPress,
  subtitle,
}) => {
  const colors = useThemeColors();

  const CardContent = () => (
    <View
      className="rounded-2xl p-4"
      style={{ backgroundColor: colors.fitnessBuddy.card }}
    >
      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View
            className="mr-3 h-10 w-10 items-center justify-center rounded-full"
            style={{ backgroundColor: color + "20" }}
          >
            {React.createElement(icon, { size: 20, color })}
          </View>
          <View>
            <Text
              className="text-sm font-semibold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {title}
            </Text>
            {subtitle && (
              <Text
                className="text-xs"
                style={{ color: colors.fitnessBuddy.mutedForeground }}
              >
                {subtitle}
              </Text>
            )}
          </View>
        </View>
        <ChevronRight size={16} color={colors.fitnessBuddy.mutedForeground} />
      </View>

      <View className="flex-row items-baseline">
        <Text
          className="text-2xl font-bold"
          style={{ color: colors.fitnessBuddy.foreground }}
        >
          {value.toFixed(0)}
        </Text>
        <Text
          className="ml-1 text-sm font-medium"
          style={{ color: colors.fitnessBuddy.mutedForeground }}
        >
          {unit}
        </Text>
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <CardContent />
      </TouchableOpacity>
    );
  }

  return <CardContent />;
};
