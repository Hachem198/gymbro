import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColors } from "@/contexts/ThemeContext";
import Clock from "lucide-react-native/dist/esm/icons/clock";
import Calendar from "lucide-react-native/dist/esm/icons/calendar";
import Activity from "lucide-react-native/dist/esm/icons/activity";

interface UpcomingWorkoutProps {
  name: string;
  duration: number;
  type: "strength" | "cardio";
  date: string;
  exercisesCount?: number;
  onPress?: () => void;
}

export const UpcomingWorkout: React.FC<UpcomingWorkoutProps> = ({
  name,
  duration,
  type,
  date,
  exercisesCount,
  onPress,
}) => {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const locale = i18n.language || "en";

    if (date.toDateString() === today.toDateString()) {
      return t("common.today", "Today");
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return t("common.tomorrow", "Tomorrow");
    } else {
      return new Intl.DateTimeFormat(locale, {
        weekday: "short",
        month: "short",
        day: "numeric",
      }).format(date);
    }
  };

  const getTypeColor = () => {
    return type === "strength"
      ? colors.fitnessBuddy.primary
      : colors.fitnessBuddy.accent;
  };

  const getTypeIcon = () => {
    return type === "strength" ? Activity : Clock;
  };

  const TypeIcon = getTypeIcon();

  return (
    <TouchableOpacity
      onPress={onPress}
      className="mb-3 rounded-3xl p-4"
      style={{
        backgroundColor: colors.fitnessBuddy.card,
      }}
      disabled={!onPress}
    >
      <View className="mb-3 flex-row items-start justify-between">
        <View className="flex-1">
          <Text
            className="mb-1 text-base font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {name}
          </Text>
          <View className="flex-row items-center">
            <Calendar size={14} color={colors.fitnessBuddy.mutedForeground} />
            <Text
              className="ml-1 text-sm"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {formatDate(date)}
            </Text>
          </View>
        </View>
        <View
          className="rounded-2xl p-2"
          style={{ backgroundColor: getTypeColor() + "20" }}
        >
          <TypeIcon size={20} color={getTypeColor()} />
        </View>
      </View>

      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Clock size={16} color={colors.fitnessBuddy.mutedForeground} />
          <Text
            className="ml-1 text-sm"
            style={{ color: colors.fitnessBuddy.mutedForeground }}
          >
            {t("fitnessBuddy.workout.durationMin", "{{duration}} min", {
              duration,
            })}
          </Text>
        </View>

        {exercisesCount && (
          <View className="flex-row items-center">
            <Activity size={16} color={colors.fitnessBuddy.mutedForeground} />
            <Text
              className="ml-1 text-sm"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {t("fitnessBuddy.workout.exercisesMin", "{{count}} exercises", {
                count: exercisesCount,
              })}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};
