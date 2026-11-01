import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import CheckCircle from "lucide-react-native/dist/esm/icons/circle-check-big";
import Circle from "lucide-react-native/dist/esm/icons/circle";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";

interface ExerciseCardProps {
  exercise: {
    exerciseId: string;
    name: string;
    sets?: number;
    reps?: number[];
    restTime?: number;
    instructions?: string[];
    gifUrl?: string;
  };
  isCompleted: boolean;
  onPress?: () => void;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  isCompleted,
  onPress,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="mb-3 flex-row items-center rounded-2xl p-4"
      style={{ backgroundColor: colors.fitnessBuddy.card }}
    >
      {/* Left: Details */}
      <View className="flex-1 pr-3">
        <View className="mb-2 flex-row items-center">
          <View className="mr-2">
            {isCompleted ? (
              <CheckCircle size={18} color={colors.fitnessBuddy.primary} />
            ) : (
              <Circle size={18} color={colors.fitnessBuddy.mutedForeground} />
            )}
          </View>
          <Text
            className="flex-1 text-base font-bold"
            numberOfLines={2}
            style={{
              color: colors.fitnessBuddy.foreground,
              textDecorationLine: isCompleted ? "line-through" : "none",
              textTransform: "capitalize",
            }}
          >
            {exercise.name}
          </Text>
        </View>

        {/* Metrics row */}
        <View className="flex-row flex-wrap gap-2">
          {exercise.sets && exercise.reps && exercise.reps.length > 0 && (
            <View
              className="rounded-full px-3 py-1"
              style={{ backgroundColor: colors.fitnessBuddy.primary + "20" }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: colors.fitnessBuddy.primary }}
              >
                {exercise.sets} × {exercise.reps.join("-")}{" "}
                {t("fitnessBuddy.exerciseDetails.reps")}
              </Text>
            </View>
          )}

          {exercise.restTime && (
            <View
              className="rounded-full px-3 py-1"
              style={{ backgroundColor: colors.fitnessBuddy.muted }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: colors.fitnessBuddy.mutedForeground }}
              >
                {t("fitnessBuddy.exerciseDetails.rest")}{" "}
                {t(
                  "fitnessBuddy.exerciseDetails.seconds",
                  "{{seconds}}s",
                  { seconds: exercise.restTime },
                )}
              </Text>
            </View>
          )}
        </View>

        {/* Instruction hint */}
        {exercise.instructions && exercise.instructions.length > 0 && (
          <Text
            className="mt-2 text-xs"
            numberOfLines={2}
            style={{ color: colors.fitnessBuddy.mutedForeground }}
          >
            {exercise.instructions[0]}
          </Text>
        )}
      </View>

      {/* Right: GIF thumbnail when available */}
      <View
        className="h-16 w-16 overflow-hidden rounded-xl"
        style={{ backgroundColor: colors.fitnessBuddy.muted }}
      >
        {exercise.gifUrl ? (
          <Image
            source={{ uri: exercise.gifUrl }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
          />
        ) : null}
      </View>
    </TouchableOpacity>
  );
};
