import React, { useMemo, useState } from "react";
import { View, Text, ScrollView, RefreshControl } from "react-native";
import Flame from "lucide-react-native/dist/esm/icons/flame";
import TrendingUp from "lucide-react-native/dist/esm/icons/trending-up";
import Clock from "lucide-react-native/dist/esm/icons/clock";
import Footprints from "lucide-react-native/dist/esm/icons/footprints";
import Activity from "lucide-react-native/dist/esm/icons/activity";
import Heart from "lucide-react-native/dist/esm/icons/heart";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import { useFitnessStore, statsForPeriodWithPlans } from "../../../lib/fitness-store";
import { PeriodSelector, type PeriodType } from "./PeriodSelector";
import { StatsCard } from "./StatsCard";
import { WorkoutsList } from "./WorkoutsList";

export const StatsTab: React.FC = React.memo(() => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>("weekly");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const loggedWorkouts = useFitnessStore((state) => state.loggedWorkouts);
  const planWorkouts = useFitnessStore((state) => state.planWorkouts);
  const profile = useFitnessStore((state) => state.profile);
  const statsData = useMemo(() => {
    const anthropo = profile
      ? {
          heightCm: profile.heightCm,
          weightKg: profile.weightKg,
          gender: profile.gender === "female" ? ("female" as const) : ("male" as const),
        }
      : undefined;
    return statsForPeriodWithPlans(
      loggedWorkouts,
      planWorkouts,
      selectedPeriod,
      selectedDate.getTime(),
      anthropo,
    );
  }, [loggedWorkouts, planWorkouts, profile, selectedPeriod, selectedDate]);

  const isLoading = false;
  const stats = statsData?.stats;
  const workouts = statsData?.workouts || [];

  const unitMinutes = t("gymbro.stats.units.minutes", "min");
  const unitCalories = t("gymbro.stats.units.calories", "kcal");
  const unitKilometers = t("gymbro.stats.units.kilometers", "km");
  const unitKilometersPerHour = t(
    "gymbro.stats.units.kilometersPerHour",
    "km/h",
  );
  const unitMinutesPerKilometer = t(
    "gymbro.stats.units.minutesPerKilometer",
    "min/km",
  );
  const unitBpm = t("gymbro.stats.units.bpm", "bpm");

  const handlePeriodChange = (period: PeriodType) => {
    setSelectedPeriod(period);
  };

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
  };

  const onRefresh = () => {
    // The query will automatically refetch when parameters change
  };

  return (
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: colors.gymbro.background }}
      refreshControl={
        <RefreshControl
          refreshing={false}
          onRefresh={onRefresh}
          tintColor={colors.gymbro.primary}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <View className="p-4 pb-24">
        {/* Header */}
        <View className="mb-6">
          <Text
            className="mb-2 text-3xl font-bold"
            style={{ color: colors.gymbro.foreground }}
          >
            {t("gymbro.stats.title", "Statistics")}
          </Text>
          <Text
            className="text-base"
            style={{ color: colors.gymbro.mutedForeground }}
          >
            {t("gymbro.stats.description", "Track your fitness progress")}
          </Text>
        </View>

        {/* Period Selector */}
        <PeriodSelector
          selectedPeriod={selectedPeriod}
          selectedDate={selectedDate}
          onPeriodChange={handlePeriodChange}
          onDateChange={handleDateChange}
        />

        {/* Loading State */}
        {isLoading ? (
          <View className="flex-1 items-center justify-center py-12">
            <Text style={{ color: colors.gymbro.mutedForeground }}>
              {t("common.loading", "Loading...")}
            </Text>
          </View>
        ) : (
          <>
            {/* Stats Grid */}
            <View className="mb-6">
              <Text
                className="mb-3 text-lg font-bold"
                style={{ color: colors.gymbro.foreground }}
              >
                {t("gymbro.stats.overviewSection", "Overview")}
              </Text>

              <View className="mb-3 flex-row gap-3">
              <StatsCard
                icon={Clock}
                label={t(
                  "gymbro.stats.metrics.duration",
                  "Duration",
                )}
                value={Math.round(stats?.durationMin || 0)}
                unit={unitMinutes}
                iconColor="#3B82F6"
              />
              <StatsCard
                icon={Flame}
                label={t(
                  "gymbro.stats.metrics.calories",
                  "Calories",
                )}
                value={Math.round(stats?.caloriesBurned || 0)}
                unit={unitCalories}
                iconColor="#EF4444"
              />
            </View>

            <View className="mb-3 flex-row gap-3">
              <StatsCard
                icon={TrendingUp}
                label={t(
                  "gymbro.stats.metrics.distance",
                  "Distance",
                )}
                value={(stats?.distanceKm || 0).toFixed(2)}
                unit={unitKilometers}
                iconColor="#10B981"
              />
              <StatsCard
                icon={Activity}
                label={t(
                  "gymbro.stats.metrics.workouts",
                  "Workouts",
                )}
                value={stats?.workouts || 0}
                iconColor="#8B5CF6"
              />
            </View>

            <View className="mb-3 flex-row gap-3">
              <StatsCard
                icon={Footprints}
                label={t(
                  "gymbro.stats.metrics.steps",
                  "Steps",
                )}
                value={Math.round(stats?.steps || 0).toLocaleString()}
                iconColor="#F59E0B"
              />
              {(stats?.heartRateAvg ?? 0) > 0 && (
                <StatsCard
                  icon={Heart}
                  label={t(
                    "gymbro.stats.metrics.avgHeartRate",
                    "Avg Heart Rate",
                  )}
                  value={Math.round(stats?.heartRateAvg || 0)}
                  unit={unitBpm}
                  iconColor="#EC4899"
                />
              )}
            </View>

              {/* Average Speed and Pace */}
              {stats &&
                ((stats.averageSpeed ?? 0) > 0 ||
                  (stats.averagePace ?? 0) > 0) && (
                  <View className="flex-row gap-3">
                    {(stats.averageSpeed ?? 0) > 0 && (
                      <StatsCard
                        icon={TrendingUp}
                        label={t("gymbro.stats.avgSpeed", "Avg Speed")}
                        value={(stats.averageSpeed ?? 0).toFixed(1)}
                        unit={unitKilometersPerHour}
                        iconColor="#06B6D4"
                      />
                    )}
                    {(stats.averagePace ?? 0) > 0 && (
                      <StatsCard
                        icon={Clock}
                        label={t("gymbro.stats.avgPace", "Avg Pace")}
                        value={(stats.averagePace ?? 0).toFixed(1)}
                        unit={unitMinutesPerKilometer}
                        iconColor="#6366F1"
                      />
                    )}
                  </View>
                )}
            </View>

            {/* Activities Breakdown */}
            {stats?.activities &&
              Object.entries(stats.activities).some(
                ([_, data]) => data.occurrences > 0,
              ) && (
                <View className="mb-6">
                  <Text
                    className="mb-3 text-lg font-bold"
                    style={{ color: colors.gymbro.foreground }}
                  >
                    {t("gymbro.stats.activities", "Activities")}
                  </Text>
                  <View
                    className="rounded-2xl p-4"
                    style={{
                      backgroundColor: colors.gymbro.card,
                    }}
                  >
                    {Object.entries(stats.activities)
                      .filter(([_, data]) => data.occurrences > 0)
                      .map(([activity, data]) => {
                        const activityLabel = t(
                          `gymbro.stats.activityTypes.${activity}`,
                          activity
                            .replace(/([A-Z])/g, " $1")
                            .replace(/_/g, " ")
                            .trim()
                            .split(/\s+/)
                            .map(
                              (word) =>
                                word.charAt(0).toUpperCase() +
                                word.slice(1).toLowerCase(),
                            )
                            .join(" "),
                        );

                        return (
                          <View
                            key={activity}
                            className="mb-2 flex-row items-center justify-between"
                          >
                            <Text
                              className="text-base font-medium"
                              style={{ color: colors.gymbro.foreground }}
                            >
                              {activityLabel}
                            </Text>
                            <Text
                              className="text-base font-semibold"
                              style={{ color: colors.gymbro.primary }}
                            >
                              {data.occurrences}
                            </Text>
                          </View>
                        );
                      })}
                  </View>
                </View>
              )}

            {/* Workouts List */}
            <WorkoutsList workouts={workouts} />
          </>
        )}
      </View>
    </ScrollView>
  );
});
