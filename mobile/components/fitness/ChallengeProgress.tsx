import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColors } from "@/contexts/ThemeContext";
import Target from "lucide-react-native/dist/esm/icons/target";
import Trophy from "lucide-react-native/dist/esm/icons/trophy";
import Clock from "lucide-react-native/dist/esm/icons/clock";
import Calendar from "lucide-react-native/dist/esm/icons/calendar";
import Zap from "lucide-react-native/dist/esm/icons/zap";
import { CircularProgress } from "../shared/CircularProgress";

interface ChallengeProgressProps {
  title: string;
  current: number;
  target: number;
  period: "daily" | "weekly" | "monthly";
  isCompleted?: boolean;
  onPress?: () => void;
}

export const ChallengeProgress: React.FC<ChallengeProgressProps> = ({
  title,
  current,
  target,
  period,
  isCompleted = false,
  onPress,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const percentage = Math.min((current / target) * 100, 100);

  const getPeriodConfig = () => {
    switch (period) {
      case "daily":
        return {
          text: t("fitnessBuddy.common.today"),
          icon: Zap,
          color: "#FF6B35",
          bgColor: "#FF6B3520",
        };
      case "weekly":
        return {
          text: t("fitnessBuddy.challenge.thisWeek"),
          icon: Calendar,
          color: "#4F46E5",
          bgColor: "#4F46E520",
        };
      case "monthly":
        return {
          text: t("fitnessBuddy.challenge.thisMonth"),
          icon: Clock,
          color: "#7C3AED",
          bgColor: "#7C3AED20",
        };
      default:
        return {
          text: "",
          icon: Target,
          color: colors.fitnessBuddy.mutedForeground,
          bgColor: colors.fitnessBuddy.muted + "20",
        };
    }
  };

  const periodConfig = getPeriodConfig();
  const PeriodIcon = periodConfig.icon;

  const getStatusColor = () => {
    if (isCompleted) return "#10B981";
    if (percentage >= 80) return "#059669";
    if (percentage >= 50) return "#D97706";
    return "#6B7280";
  };

  const getStatusText = () => {
    if (isCompleted) return t("fitnessBuddy.challenge.completed");
    if (percentage >= 80) return t("fitnessBuddy.challenge.almostThere");
    if (percentage >= 50) return t("fitnessBuddy.challenge.goodProgress");
    return t("fitnessBuddy.challenge.keepGoing");
  };

  const statusColor = getStatusColor();

  return (
    <TouchableOpacity
      onPress={onPress}
      className="mb-4 rounded-2xl p-5"
      style={{
        backgroundColor: colors.fitnessBuddy.card,
      }}
      disabled={!onPress}
    >
      {/* Header with period badge */}
      <View className="mb-4 flex-row items-center justify-between">
        <View className="flex-1">
          <Text
            className="text-lg font-bold capitalize"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {title}
          </Text>
        </View>

        <View
          className="flex-row items-center rounded-full px-3 py-1.5"
          style={{ backgroundColor: periodConfig.bgColor }}
        >
          <PeriodIcon size={14} color={periodConfig.color} />
          <Text
            className="ml-1.5 text-xs font-semibold"
            style={{ color: periodConfig.color }}
          >
            {periodConfig.text}
          </Text>
        </View>
      </View>

      {/* Progress section with circular progress */}
      <View className="mb-4 flex-row items-center">
        {/* Circular Progress */}
        <View className="mr-4">
          <CircularProgress
            progress={percentage}
            size={70}
            strokeWidth={6}
            progressColor={statusColor}
            backgroundColor={colors.fitnessBuddy.background}
          >
            {() => (
              <View className="items-center justify-center">
                {isCompleted ? (
                  <Trophy size={20} color={statusColor} />
                ) : (
                  <Text
                    className="text-xs font-bold"
                    style={{ color: statusColor }}
                  >
                    {Math.round(percentage)}%
                  </Text>
                )}
              </View>
            )}
          </CircularProgress>
        </View>

        {/* Progress details */}
        <View className="flex-1">
          <View className="mb-2 flex-row items-center">
            <Text className="text-2xl font-bold" style={{ color: statusColor }}>
              {current.toLocaleString()}
            </Text>
            <Text
              className="ml-2 text-lg"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              / {target.toLocaleString()}
            </Text>
          </View>

          {/* Status text */}
          <View className="flex-row items-center">
            {isCompleted ? (
              <Trophy size={14} color={statusColor} />
            ) : (
              <Target size={14} color={statusColor} />
            )}
            <Text
              className="ml-1.5 text-sm font-medium"
              style={{ color: statusColor }}
            >
              {getStatusText()}
            </Text>
          </View>

          {/* Remaining count */}
          {!isCompleted && (
            <Text
              className="mt-1 text-xs"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {Math.max(0, target - current).toLocaleString()}{" "}
              {t("fitnessBuddy.challenge.left")}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};
