import React, { useMemo } from "react";
import { View, Text, ScrollView, RefreshControl } from "react-native";
import { useTranslation } from "react-i18next";
import Activity from "lucide-react-native/dist/esm/icons/activity";
import Target from "lucide-react-native/dist/esm/icons/target";
import Clock from "lucide-react-native/dist/esm/icons/clock";
import Calendar from "lucide-react-native/dist/esm/icons/calendar";
import TrendingUp from "lucide-react-native/dist/esm/icons/trending-up";
import Flame from "lucide-react-native/dist/esm/icons/flame";
import Footprints from "lucide-react-native/dist/esm/icons/footprints";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useFitnessBuddyContext } from "../../contexts/fitness-context";
import {
  StatCard,
  ChallengeProgress,
  UpcomingWorkout,
  SuggestedMeal,
} from "../../components/fitness";

interface OverviewTabProps {
  onNavigateToTab?: (tabIndex: number) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = React.memo(
  ({ onNavigateToTab }) => {
    const { t } = useTranslation();
    const colors = useThemeColors();
    const {
      statsWithChallenges,
      upcomingWorkouts,
      suggestedMeals,
      dailyCaloriesTarget,
      isLoading,
    } = useFitnessBuddyContext();
    const todayStats = statsWithChallenges?.todayStats;
    const weeklyStats = statsWithChallenges?.weeklyStats;
    const challenges = statsWithChallenges?.challenges || [];
    const activeChallenges = challenges.filter((challenge) => challenge.active);
    const completedChallenges = activeChallenges.filter(
      (challenge) => challenge.isCompleted,
    );

    // Format upcoming workouts for display
    const formattedUpcomingWorkouts = useMemo(() => {
      if (!upcomingWorkouts || upcomingWorkouts.length === 0) return [];

      return upcomingWorkouts.map((workout) => ({
        name: workout.name,
        duration: workout.durationMin,
        type: workout.type as "strength" | "cardio",
        date: new Date(workout.date).toISOString().split("T")[0],
        exercisesCount: workout.exercisesIds.length,
      }));
    }, [upcomingWorkouts]);

    const challengeLabel = t(
      "fitnessBuddy.challenge.challengeLabel",
      "Challenge",
    );

    const onRefresh = (): void => {
      console.log("Overview refresh skipped; data is local");
    };

    if (isLoading) {
      return (
        <View
          className="flex-1 items-center justify-center"
          style={{ backgroundColor: colors.fitnessBuddy.background }}
        >
          <Text style={{ color: colors.fitnessBuddy.foreground }}>
            {t("common.loading", "Loading...")}
          </Text>
        </View>
      );
    }

    return (
      <ScrollView
        className="flex-1"
        style={{ backgroundColor: colors.fitnessBuddy.background }}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={onRefresh}
            tintColor={colors.fitnessBuddy.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View className="p-4 pb-24">
          {/* Header */}
          <View className="mb-6">
            <Text
              className="mb-2 text-3xl font-bold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {t("fitnessBuddy.tabs.overview", "Overview")}
            </Text>
            <Text
              className="text-base"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {t(
                "fitnessBuddy.overview.subtitle",
                "Your fitness journey at a glance",
              )}
            </Text>
          </View>

          {/* Today's Stats */}
          <View className="mb-6">
            <Text
              className="mb-4 text-xl font-semibold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {t("fitnessBuddy.overview.todayProgress", "Today's Progress")}
            </Text>
            <View className="flex-row gap-3">
              <StatCard
                title={t("fitnessBuddy.overview.steps", "Steps")}
                value={todayStats?.steps?.toLocaleString() || "0"}
                icon={
                  <Footprints size={20} color={colors.fitnessBuddy.primary} />
                }
              />
              <StatCard
                title={t("fitnessBuddy.overview.calories", "Calories")}
                value={todayStats?.caloriesBurned?.toLocaleString() || "0"}
                subtitle={t("fitnessBuddy.overview.burned", "burned")}
                icon={<Flame size={20} color={colors.fitnessBuddy.accent} />}
              />
            </View>
            <View className="mt-3 flex-row gap-3">
              <StatCard
                title={t("fitnessBuddy.overview.duration", "Duration")}
                value={`${todayStats?.durationMin || 0}m`}
                icon={<Clock size={20} color={colors.fitnessBuddy.primary} />}
              />
              <StatCard
                title={t("fitnessBuddy.overview.distance", "Distance")}
                value={`${(todayStats?.distanceKm || 0).toFixed(1)}km`}
                icon={<Activity size={20} color={colors.fitnessBuddy.accent} />}
              />
            </View>
          </View>

          {/* Weekly Overview */}
          <View className="mb-6">
            <Text
              className="mb-4 text-xl font-semibold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {t("fitnessBuddy.overview.thisWeek", "This Week")}
            </Text>
            <View className="flex-row gap-3">
              <StatCard
                title={t("fitnessBuddy.overview.workouts", "Workouts")}
                value={weeklyStats?.workouts || 0}
                icon={<Target size={20} color={colors.fitnessBuddy.primary} />}
              />
              <StatCard
                title={t("fitnessBuddy.overview.totalTime", "Total Time")}
                value={`${Math.round((weeklyStats?.durationMin || 0) / 60)}h`}
                icon={
                  <TrendingUp size={20} color={colors.fitnessBuddy.accent} />
                }
              />
            </View>
          </View>

          {/* Active Challenges */}
          {activeChallenges.length > 0 && (
            <View className="mb-6">
              <View className="mb-4 flex-row items-center justify-between">
                <Text
                  className="text-xl font-semibold"
                  style={{ color: colors.fitnessBuddy.foreground }}
                >
                  {t(
                    "fitnessBuddy.overview.activeChallenges",
                    "Active Challenges",
                  )}
                </Text>
                <Text
                  className="text-sm"
                  style={{ color: colors.fitnessBuddy.mutedForeground }}
                >
                  {t(
                    "fitnessBuddy.overview.challengesCompleted",
                    "{{completed}}/{{total}} completed",
                    {
                      completed: completedChallenges.length,
                      total: activeChallenges.length,
                    },
                  )}
                </Text>
              </View>
              {activeChallenges.slice(0, 2).map((challenge) => {
                const defaultTypeLabel = challenge.type
                  .replace(/([A-Z])/g, " $1")
                  .replace(/_/g, " ")
                  .trim()
                  .split(/\s+/)
                  .map(
                    (word) =>
                      word.charAt(0).toUpperCase() +
                      word.slice(1).toLowerCase(),
                  )
                  .join(" ");
                const defaultTitle = `${defaultTypeLabel} ${challengeLabel}`;

                return (
                  <ChallengeProgress
                    key={challenge._id}
                    title={t(
                      `fitnessBuddy.challenge.types.${challenge.type}`,
                      defaultTitle,
                    )}
                    current={challenge.current || 0}
                    target={challenge.targetNumber}
                    period={challenge.period}
                    isCompleted={challenge.isCompleted}
                    onPress={() => {
                      console.log(
                        "Challenges tab is hidden; navigation skipped",
                      );
                    }}
                  />
                );
              })}
            </View>
          )}

          {/* Upcoming Workouts */}
          {formattedUpcomingWorkouts.length > 0 && (
            <View className="mb-6">
              <Text
                className="mb-4 text-xl font-semibold"
                style={{ color: colors.fitnessBuddy.foreground }}
              >
                {t(
                  "fitnessBuddy.overview.upcomingWorkouts",
                  "Upcoming Workouts",
                )}
              </Text>
              {formattedUpcomingWorkouts.map((workout, index) => (
                <UpcomingWorkout
                  key={index}
                  name={workout.name}
                  duration={workout.duration}
                  type={workout.type}
                  date={workout.date}
                  exercisesCount={workout.exercisesCount}
                  onPress={() => onNavigateToTab?.(0)}
                />
              ))}
            </View>
          )}

          {/* Suggested Meals */}
          {suggestedMeals && suggestedMeals.length > 0 && (
            <View className="mb-6">
              <View className="mb-4 flex-row items-center justify-between">
                <Text
                  className="text-xl font-semibold"
                  style={{ color: colors.fitnessBuddy.foreground }}
                >
                  {t("fitnessBuddy.suggestedMeals.title", "Suggested Meals")}
                </Text>
                {dailyCaloriesTarget && dailyCaloriesTarget > 0 && (
                  <View className="flex-row items-center">
                    <Flame size={16} color={colors.fitnessBuddy.primary} />
                    <Text
                      className="ml-1 text-sm font-medium"
                      style={{ color: colors.fitnessBuddy.primary }}
                    >
                      {t(
                        "fitnessBuddy.suggestedMeals.dailyTarget",
                        "{{calories}} cal daily target",
                        {
                          calories: dailyCaloriesTarget,
                        },
                      )}
                    </Text>
                  </View>
                )}
              </View>
              {suggestedMeals.map((meal, index) => (
                <SuggestedMeal
                  key={index}
                  name={meal.name}
                  calories={meal.calories}
                  time={meal.time}
                  foods={meal.foods}
                />
              ))}
            </View>
          )}

          {/* Empty State */}
          {!todayStats &&
            !activeChallenges.length &&
            !formattedUpcomingWorkouts.length &&
            !suggestedMeals?.length && (
              <View className="flex-1 items-center justify-center py-12">
                <Calendar
                  size={48}
                  color={colors.fitnessBuddy.mutedForeground}
                />
                <Text
                  className="mb-2 mt-4 text-lg font-semibold"
                  style={{ color: colors.fitnessBuddy.foreground }}
                >
                  {t(
                    "fitnessBuddy.overview.emptyState.title",
                    "Start Your Fitness Journey",
                  )}
                </Text>
                <Text
                  className="text-center text-base"
                  style={{ color: colors.fitnessBuddy.mutedForeground }}
                >
                  {t(
                    "fitnessBuddy.overview.emptyState.subtitle",
                    "Create a plan or add a workout to see your progress here",
                  )}
                </Text>
              </View>
            )}
        </View>
      </ScrollView>
    );
  },
);
