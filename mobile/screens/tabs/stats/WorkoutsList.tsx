import React from "react";
import { View, Text } from "react-native";
import Dumbbell from "lucide-react-native/dist/esm/icons/dumbbell";
import Clock from "lucide-react-native/dist/esm/icons/clock";
import Flame from "lucide-react-native/dist/esm/icons/flame";
import TrendingUp from "lucide-react-native/dist/esm/icons/trending-up";
import PersonStanding from "lucide-react-native/dist/esm/icons/person-standing";
import Bike from "lucide-react-native/dist/esm/icons/bike";
import Waves from "lucide-react-native/dist/esm/icons/waves";
import Mountain from "lucide-react-native/dist/esm/icons/mountain";
import Heart from "lucide-react-native/dist/esm/icons/heart";
import Zap from "lucide-react-native/dist/esm/icons/zap";
import Sparkles from "lucide-react-native/dist/esm/icons/sparkles";
import ActivityIcon from "lucide-react-native/dist/esm/icons/activity";
import type { LucideIcon } from "lucide-react-native/dist/lucide-react-native";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import type { LoggedWorkout } from "@/lib/fitness-store";
import {
  formatDateWithLocale,
  type DateFormat,
} from "@/utils/dateUtils";
import { useStoredValue } from "@/hooks/useStoredValue";

type Workout = LoggedWorkout;

interface WorkoutsListProps {
  workouts: Workout[];
}

const humanizeKey = (value: string) =>
  value
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

// Helper function to get icon for activity type
const getActivityIcon = (activityType?: string): LucideIcon => {
  const iconMap: Record<string, LucideIcon> = {
    running: PersonStanding,
    cycling: Bike,
    swimming: Waves,
    hiking: Mountain,
    yoga: Heart,
    hiit: Zap,
    strength: Dumbbell,
    mobility: Sparkles,
    pilates: Heart,
    other: ActivityIcon,
  };

  return iconMap[activityType || "other"] || Dumbbell;
};

const WorkoutItem: React.FC<{ workout: Workout }> = ({ workout }) => {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const { value: dateFormat } = useStoredValue<DateFormat>(
    "dateFormat",
    "default",
  );

  const activityTypeColors: Record<string, string> = {
    running: "#3B82F6",
    cycling: "#10B981",
    swimming: "#06B6D4",
    hiking: "#8B5CF6",
    yoga: "#EC4899",
    hiit: "#EF4444",
    strength: "#F59E0B",
    mobility: "#A78BFA",
    pilates: "#F472B6",
    other: "#6B7280",
  };

  const activityColor =
    activityTypeColors[workout.activityType || "other"] ||
    colors.fitnessBuddy.primary;

  const ActivityIconComponent = getActivityIcon(workout.activityType);
  const unitMinutes = t("fitnessBuddy.stats.units.minutes", "min");
  const unitCalories = t("fitnessBuddy.stats.units.calories", "kcal");
  const unitKilometers = t("fitnessBuddy.stats.units.kilometers", "km");

  const activityLabel = workout.activityType
    ? t(
        `fitnessBuddy.stats.activityTypes.${workout.activityType}`,
        humanizeKey(workout.activityType),
      )
    : t("fitnessBuddy.stats.workoutItem.defaultLabel", "Workout");

  return (
    <View
      className="mb-3 rounded-2xl p-4"
      style={{
        backgroundColor: colors.fitnessBuddy.card,
      }}
    >
      {/* Header */}
      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View
            className="mr-3 rounded-xl p-2"
            style={{ backgroundColor: activityColor + "20" }}
          >
            <ActivityIconComponent size={20} color={activityColor} />
          </View>
          <View>
            <Text
              className="text-base font-semibold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {activityLabel}
            </Text>
            <Text
              className="text-xs"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {formatDateWithLocale(new Date(workout.date), dateFormat)}
            </Text>
          </View>
        </View>
      </View>

      {/* Stats Grid */}
      <View className="flex-row flex-wrap gap-2">
        {workout.durationMin && (
          <View className="flex-1 flex-row items-center rounded-lg bg-opacity-50 p-2">
            <Clock
              size={14}
              color={colors.fitnessBuddy.mutedForeground}
              style={{ marginRight: 4 }}
            />
            <Text
              className="text-xs font-medium"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {t(
                "fitnessBuddy.stats.workoutItem.duration",
                "{{minutes}} {{unit}}",
                { minutes: workout.durationMin, unit: unitMinutes },
              )}
            </Text>
          </View>
        )}

        {workout.caloriesBurned && (
          <View className="flex-1 flex-row items-center rounded-lg bg-opacity-50 p-2">
            <Flame
              size={14}
              color={colors.fitnessBuddy.mutedForeground}
              style={{ marginRight: 4 }}
            />
            <Text
              className="text-xs font-medium"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {t(
                "fitnessBuddy.stats.workoutItem.calories",
                "{{calories}} {{unit}}",
                { calories: workout.caloriesBurned, unit: unitCalories },
              )}
            </Text>
          </View>
        )}

        {workout.distanceKm && (
          <View className="flex-1 flex-row items-center rounded-lg bg-opacity-50 p-2">
            <TrendingUp
              size={14}
              color={colors.fitnessBuddy.mutedForeground}
              style={{ marginRight: 4 }}
            />
            <Text
              className="text-xs font-medium"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {t(
                "fitnessBuddy.stats.workoutItem.distance",
                "{{distance}} {{unit}}",
                {
                  distance: workout.distanceKm.toFixed(2),
                  unit: unitKilometers,
                },
              )}
            </Text>
          </View>
        )}
      </View>

      {/* Notes */}
      {workout.notes && (
        <Text
          className="mt-2 text-xs italic"
          style={{ color: colors.fitnessBuddy.mutedForeground }}
        >
          {workout.notes}
        </Text>
      )}
    </View>
  );
};

export const WorkoutsList: React.FC<WorkoutsListProps> = ({ workouts }) => {
  const colors = useThemeColors();
  const { t } = useTranslation();

  if (workouts.length === 0) {
    return (
      <View className="items-center justify-center py-8">
        <ActivityIcon
          size={48}
          color={colors.fitnessBuddy.mutedForeground}
          style={{ marginBottom: 12 }}
        />
        <Text
          className="mb-2 text-center text-base font-semibold"
          style={{ color: colors.fitnessBuddy.foreground }}
        >
          {t("fitnessBuddy.stats.workoutsList.emptyState.title", "No Workouts")}
        </Text>
        <Text
          className="text-center text-sm"
          style={{ color: colors.fitnessBuddy.mutedForeground }}
        >
          {t(
            "fitnessBuddy.stats.workoutsList.emptyState.description",
            "No workouts recorded for this period",
          )}
        </Text>
      </View>
    );
  }

  return (
    <View>
      <Text
        className="mb-3 text-lg font-bold"
        style={{ color: colors.fitnessBuddy.foreground }}
      >
        {t(
          "fitnessBuddy.stats.workoutsList.heading",
          "Workouts ({{count}})",
          { count: workouts.length },
        )}
      </Text>
      {workouts.map((workout) => (
        <WorkoutItem key={workout._id} workout={workout} />
      ))}
    </View>
  );
};
