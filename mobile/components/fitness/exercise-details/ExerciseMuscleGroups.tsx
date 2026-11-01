import React from "react";
import { View, Text } from "react-native";
import Target from "lucide-react-native/dist/esm/icons/target";
import TrendingUp from "lucide-react-native/dist/esm/icons/trending-up";
import { useThemeColors } from "@/contexts/ThemeContext";

interface ExerciseMuscleGroupsProps {
  targetMuscles: string[];
  secondaryMuscles: string[];
}

export const ExerciseMuscleGroups: React.FC<ExerciseMuscleGroupsProps> = ({
  targetMuscles,
  secondaryMuscles,
}) => {
  const colors = useThemeColors();

  const renderMuscleChip = (muscle: string, isPrimary: boolean) => {
    const bgColor = isPrimary
      ? colors.fitnessBuddy.primary + "20"
      : colors.fitnessBuddy.muted;
    const textColor = isPrimary
      ? colors.fitnessBuddy.primary
      : colors.fitnessBuddy.mutedForeground;

    return (
      <View
        key={muscle}
        className="mb-2 mr-2 rounded-full px-3 py-2"
        style={{ backgroundColor: bgColor }}
      >
        <Text
          className="text-xs font-semibold capitalize"
          style={{ color: textColor }}
        >
          {muscle}
        </Text>
      </View>
    );
  };

  return (
    <View>
      {targetMuscles && targetMuscles.length > 0 && (
        <View className="mb-4">
          <View className="mb-2 flex-row items-center">
            <Target size={18} color={colors.fitnessBuddy.primary} />
            <Text
              className="ml-2 text-sm font-bold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              Target Muscles
            </Text>
          </View>
          <View className="flex-row flex-wrap">
            {targetMuscles.map((muscle) => renderMuscleChip(muscle, true))}
          </View>
        </View>
      )}

      {secondaryMuscles && secondaryMuscles.length > 0 && (
        <View>
          <View className="mb-2 flex-row items-center">
            <TrendingUp size={18} color={colors.fitnessBuddy.mutedForeground} />
            <Text
              className="ml-2 text-sm font-bold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              Secondary Muscles
            </Text>
          </View>
          <View className="flex-row flex-wrap">
            {secondaryMuscles.map((muscle) => renderMuscleChip(muscle, false))}
          </View>
        </View>
      )}
    </View>
  );
};
