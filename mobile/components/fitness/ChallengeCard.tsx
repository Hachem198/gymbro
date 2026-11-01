import Target from "lucide-react-native/dist/esm/icons/target";
import Calendar from "lucide-react-native/dist/esm/icons/calendar";
import Trash2 from "lucide-react-native/dist/esm/icons/trash-2";
import Edit3 from "lucide-react-native/dist/esm/icons/pen-line";
import Footprints from "lucide-react-native/dist/esm/icons/footprints";
import Flame from "lucide-react-native/dist/esm/icons/flame";
import MapPin from "lucide-react-native/dist/esm/icons/map-pin";
import Clock from "lucide-react-native/dist/esm/icons/clock";
import User from "lucide-react-native/dist/esm/icons/user";
import Activity from "lucide-react-native/dist/esm/icons/activity";
import List from "lucide-react-native/dist/esm/icons/list";
import Dumbbell from "lucide-react-native/dist/esm/icons/dumbbell";
import CheckCircle from "lucide-react-native/dist/esm/icons/circle-check-big";
import AlertTriangle from "lucide-react-native/dist/esm/icons/triangle-alert";
import React, { useMemo } from "react";
import { TouchableOpacity, View, Text } from "react-native";
import { useThemeColors } from "../../contexts/ThemeContext";
import type { FitnessChallenge } from "@/lib/types/fitness";
import { useTranslation } from "react-i18next";

const humanizeKey = (value: string) =>
  value
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

const getChallengeTypeKey = (type: FitnessChallenge["type"]): string => type;

const getUnitKey = (type: FitnessChallenge["type"]): string => {
  switch (type) {
    case "steps":
      return "steps";
    case "caloriesBurned":
      return "caloriesBurned";
    case "distanceKm":
      return "distanceKm";
    case "durationMin":
      return "durationMin";
    case "walks":
      return "walks";
    case "runs":
      return "runs";
    case "activities":
      return "activities";
    case "workouts":
      return "workouts";
    default:
      return type;
  }
};

const unitFallbacks: Record<string, string> = {
  steps: "steps",
  caloriesBurned: "kcal",
  distanceKm: "km",
  durationMin: "min",
  walks: "walks",
  runs: "runs",
  activities: "activities",
  workouts: "workouts",
};

const getPeriodKey = (period: FitnessChallenge["period"]): string => period;

const getChallengeIcon = (type: FitnessChallenge["type"]) => {
  switch (type) {
    case "steps":
      return Footprints;
    case "caloriesBurned":
      return Flame;
    case "distanceKm":
      return MapPin;
    case "durationMin":
      return Clock;
    case "walks":
      return User;
    case "runs":
      return Activity;
    case "activities":
      return List;
    case "workouts":
      return Dumbbell;
    default:
      return Target;
  }
};

const getChallengeColor = (type: FitnessChallenge["type"]) => {
  switch (type) {
    case "steps":
      return "#3B82F6";
    case "caloriesBurned":
      return "#EF4444";
    case "distanceKm":
      return "#10B981";
    case "durationMin":
      return "#F59E0B";
    case "walks":
      return "#8B5CF6";
    case "runs":
      return "#EC4899";
    case "activities":
      return "#06B6D4";
    case "workouts":
      return "#F97316";
    default:
      return "#6B7280";
  }
};

const getElapsedFraction = (period: FitnessChallenge["period"]): number => {
  const now = new Date();
  if (period === "daily") {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return Math.min(
      1,
      Math.max(
        0,
        (now.getTime() - start.getTime()) / (end.getTime() - start.getTime()),
      ),
    );
  }
  if (period === "weekly") {
    const day = now.getDay();
    const diffToMonday = (day + 6) % 7; // 0=Monday
    const start = new Date(now);
    start.setDate(start.getDate() - diffToMonday);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return Math.min(
      1,
      Math.max(
        0,
        (now.getTime() - start.getTime()) / (end.getTime() - start.getTime()),
      ),
    );
  }
  // monthly
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return Math.min(
    1,
    Math.max(
      0,
      (now.getTime() - start.getTime()) / (end.getTime() - start.getTime()),
    ),
  );
};

interface ChallengeCardProps {
  challenge: FitnessChallenge;
  onEdit: (challenge: FitnessChallenge) => void;
  onDelete: (challengeId: string) => void;
}

export const ChallengeCard: React.FC<ChallengeCardProps> = ({
  challenge,
  onEdit,
  onDelete,
}) => {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const ChallengeIcon = getChallengeIcon(challenge.type);
  const challengeColor = getChallengeColor(challenge.type);

  const current = challenge.current ?? 0;
  const target = Math.max(0, challenge.targetNumber);
  const remaining = Math.max(0, target - current);
  const computedPct = target > 0 ? (current / target) * 100 : 0;
  const percent = Math.max(
    0,
    Math.min(100, challenge.percentage ?? computedPct),
  );
  const elapsedFraction = getElapsedFraction(challenge.period);
  const expectedPct = elapsedFraction * 100;

  const typeKey = getChallengeTypeKey(challenge.type);
  const periodKey = getPeriodKey(challenge.period);
  const unitKey = getUnitKey(challenge.type);

  const challengeTypeLabel = t(
    `fitnessBuddy.challenge.types.${typeKey}`,
    humanizeKey(typeKey),
  );
  const periodLabel = t(
    `fitnessBuddy.challenge.periods.${periodKey}`,
    humanizeKey(periodKey),
  );
  const unitFallback = unitKey ? unitFallbacks[unitKey] ?? humanizeKey(unitKey) : "";
  const unitLabel = unitKey
    ? t(`fitnessBuddy.challenge.units.${unitKey}`, unitFallback)
    : "";

  const currentLabel = t(
    "fitnessBuddy.challenge.labels.current",
    "Current",
  );
  const targetLabel = t(
    "fitnessBuddy.challenge.labels.target",
    "Target",
  );
  const remainingLabel = t(
    "fitnessBuddy.challenge.labels.remaining",
    "Remaining",
  );
  const percentCompleteLabel = t(
    "fitnessBuddy.challenge.labels.percentComplete",
    "{{percent}}% complete",
    { percent: percent.toFixed(1) },
  );
  const expectedLabel = t(
    "fitnessBuddy.challenge.labels.expected",
    "Expected: {{percent}}%",
    { percent: expectedPct.toFixed(0) },
  );
  const editLabel = t("fitnessBuddy.common.edit", "Edit");
  const deleteLabel = t("fitnessBuddy.common.delete", "Delete");

  const status = useMemo(() => {
    if (challenge.isCompleted || current >= target) {
      return {
        label: t("fitnessBuddy.challenge.status.completed", "Completed"),
        toneBg: "#10B98120",
        toneFg: "#10B981",
        icon: CheckCircle,
      } as const;
    }
    if (!challenge.active) {
      return {
        label: t("fitnessBuddy.challenge.status.inactive", "Inactive"),
        toneBg: colors.fitnessBuddy.muted + "30",
        toneFg: colors.fitnessBuddy.mutedForeground,
        icon: Clock,
      } as const;
    }
    if (percent + 5 >= expectedPct) {
      return {
        label: t("fitnessBuddy.challenge.status.onTrack", "On Track"),
        toneBg: challengeColor + "1A",
        toneFg: challengeColor,
        icon: Clock,
      } as const;
    }
    return {
      label: t("fitnessBuddy.challenge.status.behind", "Behind"),
      toneBg: colors.fitnessBuddy.destructive + "1A",
      toneFg: colors.fitnessBuddy.destructive,
      icon: AlertTriangle,
    } as const;
  }, [
    challenge.active,
    challenge.isCompleted,
    current,
    target,
    percent,
    expectedPct,
    colors.fitnessBuddy.muted,
    colors.fitnessBuddy.mutedForeground,
    colors.fitnessBuddy.destructive,
    challengeColor,
    t,
  ]);

  return (
    <View
      className="mx-4 mb-4 rounded-3xl p-6"
      style={{
        backgroundColor: challengeColor + "0F",
      }}
    >
      {/* Header */}
      <View className="mb-4 flex-row items-center justify-between">
        <View className="flex-row items-center gap-3">
          <View
            className="rounded-2xl p-2"
            style={{ backgroundColor: challengeColor + "1A" }}
          >
            <ChallengeIcon size={20} color={challengeColor} />
          </View>
          <View>
            <Text
              className="text-lg font-semibold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {challengeTypeLabel}
            </Text>
            <View className="flex-row items-center gap-2">
              <Calendar size={14} color={colors.fitnessBuddy.mutedForeground} />
              <Text
                className="text-sm"
                style={{ color: colors.fitnessBuddy.mutedForeground }}
              >
                {periodLabel}
              </Text>
            </View>
          </View>
        </View>
        <View className="flex-row gap-2">
          <TouchableOpacity
            className="rounded-xl px-3 py-2"
            style={{ backgroundColor: colors.fitnessBuddy.muted + "30" }}
            onPress={() => onEdit(challenge)}
            accessibilityRole="button"
            accessibilityLabel={editLabel}
          >
            <View className="flex-row items-center gap-1">
              <Edit3 size={16} color={colors.fitnessBuddy.mutedForeground} />
              <Text
                className="text-xs"
                style={{ color: colors.fitnessBuddy.mutedForeground }}
              >
                {editLabel}
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            className="rounded-xl px-3 py-2"
            style={{ backgroundColor: colors.fitnessBuddy.destructive + "1A" }}
            onPress={() => onDelete(challenge._id)}
            accessibilityRole="button"
            accessibilityLabel={deleteLabel}
          >
            <View className="flex-row items-center gap-1">
              <Trash2 size={16} color={colors.fitnessBuddy.destructive} />
              <Text
                className="text-xs"
                style={{ color: colors.fitnessBuddy.destructive }}
              >
                {deleteLabel}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats */}
      <View className="mb-4">
        <View className="mb-4 flex-row items-end justify-between">
          <View className="flex-1 pr-2">
            <Text
              className="text-3xl font-extrabold"
              style={{ color: challengeColor }}
            >
              {current.toLocaleString()}
            </Text>
            <Text
              className="text-xs"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {currentLabel}
              {unitLabel ? ` • ${unitLabel}` : ""}
            </Text>
          </View>

          <View className="items-center">
            <Text
              className="text-base font-semibold"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              →
            </Text>
          </View>

          <View className="flex-1 items-end pl-2">
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {target.toLocaleString()}
            </Text>
            <Text
              className="text-xs"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {targetLabel}
              {unitLabel ? ` • ${unitLabel}` : ""}
            </Text>
          </View>
        </View>

        <View className="mb-2">
          <View
            className="h-2 rounded-full"
            style={{ backgroundColor: colors.fitnessBuddy.background }}
          >
            <View
              className="h-2 rounded-full"
              style={{ backgroundColor: challengeColor, width: `${percent}%` }}
            />
          </View>
        </View>

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <View
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: challengeColor }}
            />
            <Text
              className="text-sm font-medium"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {percentCompleteLabel}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Text
              className="text-sm"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {`${remainingLabel}: `}
              <Text
                className="font-semibold"
                style={{ color: colors.fitnessBuddy.foreground }}
              >
                {remaining.toLocaleString()}
              </Text>
              {unitLabel ? ` ${unitLabel}` : ""}
            </Text>
          </View>
        </View>
      </View>

      {/* Status */}
      <View className="flex-row items-center justify-between">
        <View
          className="flex-row items-center gap-2 rounded-2xl px-3 py-1"
          style={{ backgroundColor: status.toneBg }}
        >
          {status.icon === CheckCircle ? (
            <CheckCircle size={14} color={status.toneFg} />
          ) : status.icon === AlertTriangle ? (
            <AlertTriangle size={14} color={status.toneFg} />
          ) : (
            <Clock size={14} color={status.toneFg} />
          )}
          <Text
            className="text-xs font-medium"
            style={{ color: status.toneFg }}
          >
            {status.label}
          </Text>
        </View>
        <Text
          className="text-xs"
          style={{ color: colors.fitnessBuddy.mutedForeground }}
        >
          {expectedLabel}
        </Text>
      </View>
    </View>
  );
};
