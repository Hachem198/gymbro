import React from "react";
import { View, Text } from "react-native";
import { CircularProgress as RNCircularProgress } from "react-native-circular-progress";
import { useThemeColors } from "../../contexts/ThemeContext";

interface CircularProgressProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  backgroundColor?: string;
  progressColor?: string;
  showPercentage?: boolean;
  children?: () => React.ReactNode;
  className?: string;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  progress,
  size = 80,
  strokeWidth = 6,
  backgroundColor,
  progressColor,
  showPercentage = false,
  children,
  className = "",
}) => {
  const themeColors = useThemeColors();

  const defaultBackgroundColor =
    backgroundColor || themeColors.budgetBuddy.muted + "20";
  const defaultProgressColor =
    progressColor || themeColors.budgetBuddy.background;

  return (
    <View className={`items-center justify-center ${className}`}>
      <RNCircularProgress
        size={size}
        width={strokeWidth}
        fill={Math.min(Math.max(progress, 0), 100)}
        tintColor={defaultProgressColor}
        backgroundColor={defaultBackgroundColor}
        rotation={0}
        lineCap="round"
      >
        {children ||
          (showPercentage
            ? () => (
                <Text
                  className="text-sm font-semibold"
                  style={{ color: themeColors.budgetBuddy.foreground }}
                >
                  {Math.round(progress)}%
                </Text>
              )
            : undefined)}
      </RNCircularProgress>
    </View>
  );
};
