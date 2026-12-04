import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import ChevronLeft from "lucide-react-native/dist/esm/icons/chevron-left";
import ChevronRight from "lucide-react-native/dist/esm/icons/chevron-right";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import type { GymbroScheduleWorkout } from "@/lib/types/fitness";
import { CircularProgress } from "../shared/CircularProgress";

interface PlanCalendarProps {
  workouts: GymbroScheduleWorkout[];
}

interface CalendarDay {
  date: Date;
  workouts: GymbroScheduleWorkout[];
  isCurrentMonth: boolean;
  isToday: boolean;
  progress: number;
  hasWorkouts: boolean;
}

export const PlanCalendar: React.FC<PlanCalendarProps> = ({ workouts }) => {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();
  const [currentDate, setCurrentDate] = useState(new Date());
  const locale = i18n.language || "en";

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const monthName = useMemo(() => {
    const label = new Intl.DateTimeFormat(locale, {
      month: "long",
      year: "numeric",
    }).format(currentDate);
    console.log("Plan calendar month", { locale, label });
    return label;
  }, [currentDate, locale]);

  // Monday-first, same order as the grid below.
  const daysOfWeek = useMemo(() => {
    const monday = new Date(2024, 0, 1);
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(monday);
      day.setDate(monday.getDate() + index);
      return new Intl.DateTimeFormat(locale, { weekday: "short" })
        .format(day)
        .replace(/\./g, "")
        .toLocaleUpperCase(locale);
    });
  }, [locale]);

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const today = new Date();
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const daysInMonth = lastDay.getDate();
    // JS getDay() is Sunday-first. Headers are Monday-first.
    const startingDayOfWeek = (firstDay.getDay() + 6) % 7;

    const days: CalendarDay[] = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push({
        date: new Date(
          currentYear,
          currentMonth,
          0 - (startingDayOfWeek - 1 - i),
        ),
        workouts: [],
        isCurrentMonth: false,
        isToday: false,
        progress: 0,
        hasWorkouts: false,
      });
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dayWorkouts = workouts.filter(
        (workout) =>
          workout.date &&
          new Date(workout.date).getDate() === day &&
          new Date(workout.date).getMonth() === currentMonth &&
          new Date(workout.date).getFullYear() === currentYear,
      );

      const completedWorkouts = dayWorkouts.filter(
        (workout) => workout.completed,
      );
      const progress =
        dayWorkouts.length > 0
          ? (completedWorkouts.length / dayWorkouts.length) * 100
          : 0;

      days.push({
        date: new Date(currentYear, currentMonth, day),
        workouts: dayWorkouts,
        isCurrentMonth: true,
        isToday:
          day === today.getDate() &&
          currentMonth === today.getMonth() &&
          currentYear === today.getFullYear(),
        progress,
        hasWorkouts: dayWorkouts.length > 0,
      });
    }

    return days;
  }, [currentMonth, currentYear, workouts]);

  const handlePreviousMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentMonth - 1);
    setCurrentDate(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentMonth + 1);
    setCurrentDate(newDate);
  };

  const formatWorkoutCount = (workouts: GymbroScheduleWorkout[]) => {
    if (workouts.length === 0) return "";
    const completed = workouts.filter((w) => w.completed).length;
    return `${completed}/${workouts.length}`;
  };

  return (
    <View
      className="rounded-2xl p-4"
      style={{ backgroundColor: colors.gymbro.card }}
    >
      <Text
        className="mb-4 text-lg font-bold"
        style={{ color: colors.gymbro.foreground }}
      >
        {t("gymbro.planDetails.calendar.title")}
      </Text>

      {/* Calendar Header */}
      <View className="mb-4 flex-row items-center justify-between">
        <TouchableOpacity
          onPress={handlePreviousMonth}
          className="rounded-full p-2"
          style={{ backgroundColor: colors.gymbro.muted }}
        >
          <ChevronLeft size={20} color={colors.gymbro.primary} />
        </TouchableOpacity>

        <Text
          className="text-lg font-semibold"
          style={{ color: colors.gymbro.foreground }}
        >
          {monthName}
        </Text>

        <TouchableOpacity
          onPress={handleNextMonth}
          className="rounded-full p-2"
          style={{ backgroundColor: colors.gymbro.muted }}
        >
          <ChevronRight size={20} color={colors.gymbro.primary} />
        </TouchableOpacity>
      </View>

      {/* Days of Week Header */}
      <View className="mb-2 flex-row">
        {daysOfWeek.map((day) => (
          <View key={day} className="flex-1 items-center py-2">
            <Text
              className="text-xs font-medium"
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {day}
            </Text>
          </View>
        ))}
      </View>

      {/* Calendar Grid */}
      <View
        className="rounded-lg p-2"
        style={{
          backgroundColor: colors.gymbro.background,
          borderColor: colors.gymbro.muted,
          borderWidth: 1,
          borderRadius: 16,
        }}
      >
        <View className="flex-row flex-wrap items-center justify-center gap-2">
          {calendarDays.map((day, index) => {
            const isSelected = false; // We can add selection later if needed
            const hasWorkouts = day.hasWorkouts;
            const isCompleted = day.progress === 100;

            return (
              <TouchableOpacity
                key={index}
                className="mb-1 w-12 items-center justify-center rounded-lg p-1"
                style={{
                  backgroundColor: isSelected
                    ? colors.gymbro.primary
                    : colors.gymbro.background + "50",
                  minHeight: 60,
                }}
                onPress={() => {
                  // Handle day press if needed
                }}
                disabled={!day.isCurrentMonth}
              >
                {hasWorkouts ? (
                  <View className="items-center justify-center">
                    <CircularProgress
                      progress={day.progress}
                      size={36}
                      strokeWidth={3}
                      backgroundColor={colors.gymbro.muted}
                      progressColor={
                        isCompleted ? colors.gymbro.primary : "#F59E0B"
                      }
                      children={() => (
                        <Text
                          className="text-xs font-bold"
                          style={{
                            color: day.isCurrentMonth
                              ? colors.gymbro.foreground
                              : colors.gymbro.mutedForeground,
                            opacity: day.isCurrentMonth ? 1 : 0.3,
                          }}
                        >
                          {day.date.getDate()}
                        </Text>
                      )}
                    />
                    <Text
                      className="mt-1 text-xs font-medium"
                      style={{
                        color: day.isCurrentMonth
                          ? colors.gymbro.mutedForeground
                          : colors.gymbro.mutedForeground,
                        opacity: day.isCurrentMonth ? 1 : 0.3,
                      }}
                    >
                      {formatWorkoutCount(day.workouts)}
                    </Text>
                  </View>
                ) : (
                  <View className="items-center justify-center">
                    <Text
                      className="text-sm font-medium"
                      style={{
                        color: day.isCurrentMonth
                          ? isSelected
                            ? colors.gymbro.foreground
                            : colors.gymbro.foreground
                          : colors.gymbro.mutedForeground,
                        opacity: day.isCurrentMonth ? 1 : 0.3,
                        fontWeight: day.isToday ? "bold" : "normal",
                      }}
                    >
                      {day.date.getDate()}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Calendar Legend */}
      <View className="mt-3 flex-row items-center justify-center gap-6">
        <View className="flex-row items-center gap-2">
          <CircularProgress
            progress={50}
            size={16}
            strokeWidth={2}
            backgroundColor={colors.gymbro.muted}
            progressColor="#F59E0B"
            children={() => null}
          />
          <Text
            className="text-sm"
            style={{ color: colors.gymbro.mutedForeground }}
          >
            {t("gymbro.planDetails.calendar.partial")}
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <CircularProgress
            progress={100}
            size={16}
            strokeWidth={2}
            backgroundColor={colors.gymbro.muted}
            progressColor={colors.gymbro.primary}
            children={() => null}
          />
          <Text
            className="text-sm"
            style={{ color: colors.gymbro.mutedForeground }}
          >
            {t("gymbro.planDetails.calendar.completed")}
          </Text>
        </View>
      </View>

      {/* Plan Statistics */}
      <PlanStatistics workouts={workouts} />
    </View>
  );
};

// Plan Statistics Component
const PlanStatistics: React.FC<{ workouts: GymbroScheduleWorkout[] }> = ({
  workouts,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  // Calculate statistics
  const totalWorkouts = workouts.length;
  const completedWorkouts = workouts.filter(
    (workout) => workout.completed,
  ).length;
  const progressPercentage =
    totalWorkouts > 0 ? (completedWorkouts / totalWorkouts) * 100 : 0;

  const completedExercises = workouts.reduce(
    (total, workout) =>
      total + workout.exercisesIds.filter((ex) => ex.isCompleted).length,
    0,
  );

  const completedDuration = workouts
    .filter((workout) => workout.completed)
    .reduce((total, workout) => total + workout.durationMin, 0);

  // Group by workout type
  const strengthWorkouts = workouts.filter(
    (workout) => workout.type === "strength",
  );
  const cardioWorkouts = workouts.filter(
    (workout) => workout.type === "cardio",
  );

  const strengthDuration = strengthWorkouts.reduce(
    (total, workout) => total + workout.durationMin,
    0,
  );
  const cardioDuration = cardioWorkouts.reduce(
    (total, workout) => total + workout.durationMin,
    0,
  );

  return (
    <View className="mt-6 space-y-4">
      {/* Overall Progress */}
      <View
        className="rounded-2xl p-4"
        style={{ backgroundColor: colors.gymbro.background }}
      >
        <Text
          className="mb-3 text-lg font-bold"
          style={{ color: colors.gymbro.foreground }}
        >
          {t("gymbro.planDetails.stats.overallProgress")}
        </Text>

        <View className="mb-4">
          <View className="mb-2 flex-row items-center justify-between">
            <Text
              className="text-sm font-medium"
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {t("gymbro.planDetails.stats.workouts")}
            </Text>
            <Text
              className="text-sm font-bold"
              style={{ color: colors.gymbro.foreground }}
            >
              {completedWorkouts}/{totalWorkouts}
            </Text>
          </View>
          <View
            className="h-2 w-full rounded-full"
            style={{ backgroundColor: colors.gymbro.muted }}
          >
            <View
              className="h-2 rounded-full"
              style={{
                width: `${Math.min(Math.max(progressPercentage, 0), 100)}%`,
                backgroundColor: colors.gymbro.primary,
              }}
            />
          </View>
        </View>

        <View className="flex-row justify-between">
          <View className="items-center">
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.gymbro.primary }}
            >
              {completedExercises}
            </Text>
            <Text
              className="text-xs font-medium"
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {t("gymbro.planDetails.stats.exercises")}
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-2xl font-bold" style={{ color: "#F59E0B" }}>
              {Math.round(completedDuration / 60)}h
            </Text>
            <Text
              className="text-xs font-medium"
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {t("gymbro.planDetails.stats.time")}
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-2xl font-bold" style={{ color: "#8B5CF6" }}>
              {Math.round(progressPercentage)}%
            </Text>
            <Text
              className="text-xs font-medium"
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {t("gymbro.planDetails.stats.complete")}
            </Text>
          </View>
        </View>
      </View>

      {/* Workout Breakdown */}
      <View
        className="rounded-2xl p-4"
        style={{ backgroundColor: colors.gymbro.background }}
      >
        <Text
          className="mb-3 text-lg font-bold"
          style={{ color: colors.gymbro.foreground }}
        >
          {t("gymbro.planDetails.stats.workoutBreakdown")}
        </Text>

        <View className="space-y-3">
          {/* Strength Training */}
          {strengthWorkouts.length > 0 && (
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View
                  className="mr-3 h-8 w-8 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: colors.gymbro.primary + "20",
                  }}
                >
                  <Text
                    className="text-lg"
                    style={{ color: colors.gymbro.primary }}
                  >
                    💪
                  </Text>
                </View>
                <View>
                  <Text
                    className="text-sm font-bold"
                    style={{ color: colors.gymbro.foreground }}
                  >
                    {t("gymbro.plans.workoutTypes.weightTraining")}
                  </Text>
                  <Text
                    className="text-xs"
                    style={{ color: colors.gymbro.mutedForeground }}
                  >
                    {strengthWorkouts.length} {t("gymbro.plans.workouts")}
                  </Text>
                </View>
              </View>
              <Text
                className="text-sm font-bold"
                style={{ color: colors.gymbro.primary }}
              >
                {Math.round(strengthDuration / 60)}h
              </Text>
            </View>
          )}

          {/* Cardio */}
          {cardioWorkouts.length > 0 && (
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View
                  className="mr-3 h-8 w-8 items-center justify-center rounded-lg"
                  style={{ backgroundColor: "#F59E0B" + "20" }}
                >
                  <Text className="text-lg" style={{ color: "#F59E0B" }}>
                    ❤️
                  </Text>
                </View>
                <View>
                  <Text
                    className="text-sm font-bold"
                    style={{ color: colors.gymbro.foreground }}
                  >
                    {t("gymbro.plans.workoutTypes.cardioCare")}
                  </Text>
                  <Text
                    className="text-xs"
                    style={{ color: colors.gymbro.mutedForeground }}
                  >
                    {cardioWorkouts.length} {t("gymbro.plans.workouts")}
                  </Text>
                </View>
              </View>
              <Text className="text-sm font-bold" style={{ color: "#F59E0B" }}>
                {Math.round(cardioDuration / 60)}h
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};
