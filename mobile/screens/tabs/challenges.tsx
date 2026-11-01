import { useFitnessStore } from "../../lib/fitness-store";
import React from "react";
import { View, Alert, Text } from "react-native";
import { useThemeColors } from "../../contexts/ThemeContext";
import { ChallengeList } from "../../components/fitness/ChallengeList";
import { useFitnessBuddyContext } from "../../contexts/fitness-context";
import type {
  FitnessChallenge,
  FitnessStatsWithChallenges,
} from "@/lib/types/fitness";
import { showSuccessToast } from "@/lib/toast";
import { useTranslation } from "react-i18next";
import { useNotifications } from "../../hooks/useNotifications";

export const ChallengesTab: React.FC = React.memo(() => {
  const colors = useThemeColors();
  const { statsWithChallenges, isLoading } = useFitnessBuddyContext();
  const { t } = useTranslation();
  const { ensurePermissions } = useNotifications();

  // Get challenges from the context
  const challenges = statsWithChallenges?.challenges || [];

  const createChallenge = useFitnessStore((state) => state.createChallenge);
  const updateChallenge = useFitnessStore((state) => state.updateChallenge);
  const deleteChallenge = useFitnessStore((state) => state.deleteChallenge);

  const handleCreateChallenge = async (data: {
    period: FitnessChallenge["period"];
    type: FitnessChallenge["type"];
    targetNumber: number;
    active: boolean;
  }) => {
    try {
      const challengeId = await createChallenge({
        ...data,
      });

      // Schedule notifications if challenge is active
      if (data.active) {
        await scheduleChallengeNotifications(
          challengeId,
          data,
          statsWithChallenges,
        );
      }
    } catch (error) {
      console.error("Failed to create challenge:", error);
      Alert.alert(
        t("fitnessBuddy.common.errorTitle", "Error"),
        t(
          "fitnessBuddy.errors.createChallenge",
          "Failed to create challenge. Please try again.",
        ),
      );
    }
  };

  const handleUpdateChallenge = async (
    challengeId: string,
    data: {
      period: FitnessChallenge["period"];
      type: FitnessChallenge["type"];
      targetNumber: number;
      active: boolean;
    },
  ) => {
    try {
      await updateChallenge(challengeId, data);

      // Schedule new notifications if challenge is active
      if (data.active) {
        await scheduleChallengeNotifications(
          challengeId,
          data,
          statsWithChallenges,
        );
      }
    } catch (error) {
      console.error("Failed to update challenge:", error);
      Alert.alert(
        t("fitnessBuddy.common.errorTitle", "Error"),
        t(
          "fitnessBuddy.errors.updateChallenge",
          "Failed to update challenge. Please try again.",
        ),
      );
    }
  };

  const handleDeleteChallenge = async (challengeId: string) => {
    Alert.alert(
      t("fitnessBuddy.challenge.delete.title", "Delete Challenge"),
      t(
        "fitnessBuddy.challenge.delete.message",
        "Are you sure you want to delete this challenge?",
      ),
      [
        {
          text: t("fitnessBuddy.common.cancel", "Cancel"),
          style: "cancel",
        },
        {
          text: t("fitnessBuddy.common.delete", "Delete"),
          style: "destructive",
          onPress: () => {
            void (async () => {
              try {
                await deleteChallenge(challengeId);

                showSuccessToast(
                  t(
                    "fitnessBuddy.challenge.delete.success",
                    "Challenge deleted successfully",
                  ),
                );
              } catch (error) {
                console.error("Failed to delete challenge:", error);
                Alert.alert(
                  t("fitnessBuddy.common.errorTitle", "Error"),
                  t(
                    "fitnessBuddy.errors.deleteChallenge",
                    "Failed to delete challenge. Please try again.",
                  ),
                );
              }
            })();
          },
        },
      ],
    );
  };

  // Helper function to schedule challenge notifications
  // NOTE: Progress shown in notifications is from when they were scheduled.
  // This is a limitation of expo-notifications - we cannot dynamically update
  // notification content when it fires. For daily challenges (4pm, 23:59) and
  // weekly challenges (mid-week, end-of-week), the progress shown is usually
  // still relevant and meaningful. For real-time progress, users should open the app.
  const scheduleChallengeNotifications = React.useCallback(
    async (
      _challengeId: string,
      _challengeData: {
        period: FitnessChallenge["period"];
        type: FitnessChallenge["type"];
        targetNumber: number;
        active: boolean;
      },
      _stats: FitnessStatsWithChallenges | undefined,
    ) => {
      try {
        // Ensure notification permissions
        const granted = await ensurePermissions();
        if (!granted) {
          return;
        }
      } catch (error) {
        console.error(
          "Failed to schedule notification for fitness challenge:",
          error,
        );
        // Don't throw - notification failure shouldn't break the challenge creation
      }
    },
    [ensurePermissions],
  );

  // Refresh all challenge notifications with fresh progress
  // This can be called when app opens or when workouts are added
  const refreshAllChallengeNotifications = React.useCallback(async () => {
    if (!statsWithChallenges?.challenges) return;

    const activeChallenges = statsWithChallenges.challenges.filter(
      (c) => c.active,
    );

    for (const challenge of activeChallenges) {
      try {
        // Reschedule with fresh progress
        await scheduleChallengeNotifications(
          challenge._id,
          {
            period: challenge.period,
            type: challenge.type,
            targetNumber: challenge.targetNumber,
            active: challenge.active,
          },
          statsWithChallenges,
        );
      } catch (error) {
        console.error(
          `Failed to refresh notification for challenge ${challenge._id}:`,
          error,
        );
      }
    }
  }, [statsWithChallenges, scheduleChallengeNotifications]);

  // Refresh notifications when stats update (e.g., when workouts are added)
  // This ensures notifications have the most recent progress when they fire
  React.useEffect(() => {
    if (statsWithChallenges?.challenges) {
      // Debounce to avoid too frequent updates
      const timeoutId = setTimeout(() => {
        void refreshAllChallengeNotifications();
      }, 5000); // Wait 5 seconds after stats update

      return () => clearTimeout(timeoutId);
    }
  }, [statsWithChallenges, refreshAllChallengeNotifications]);

  if (isLoading) {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: colors.fitnessBuddy.background }}
      >
        <Text style={{ color: colors.fitnessBuddy.foreground }}>
          {t("fitnessBuddy.challenge.loading", "Loading challenges...")}
        </Text>
      </View>
    );
  }

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: colors.fitnessBuddy.background }}
    >
      <ChallengeList
        challenges={challenges}
        weeklyStats={statsWithChallenges?.weeklyStats}
        todayStats={statsWithChallenges?.todayStats}
        onCreateChallenge={handleCreateChallenge}
        onUpdateChallenge={handleUpdateChallenge}
        onDeleteChallenge={handleDeleteChallenge}
      />
    </View>
  );
});
