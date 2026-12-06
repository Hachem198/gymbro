import type { CustomGoalItem, ObjectiveMetric } from "@gymbro/models";
import Activity from "lucide-react-native/dist/esm/icons/activity";
import Calendar from "lucide-react-native/dist/esm/icons/calendar";
import Clock from "lucide-react-native/dist/esm/icons/clock";
import Dumbbell from "lucide-react-native/dist/esm/icons/dumbbell";
import Flame from "lucide-react-native/dist/esm/icons/flame";
import Footprints from "lucide-react-native/dist/esm/icons/footprints";
import List from "lucide-react-native/dist/esm/icons/list";
import MapPin from "lucide-react-native/dist/esm/icons/map-pin";
import Edit3 from "lucide-react-native/dist/esm/icons/pen-line";
import Target from "lucide-react-native/dist/esm/icons/target";
import Trash2 from "lucide-react-native/dist/esm/icons/trash-2";
import Weight from "lucide-react-native/dist/esm/icons/weight";
import React, { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColors } from "../../contexts/ThemeContext";

const metricIcon = (metric: ObjectiveMetric) => {
  switch (metric) {
    case "steps":
      return Footprints;
    case "caloriesBurned":
      return Flame;
    case "distanceKm":
      return MapPin;
    case "activeMinutes":
      return Clock;
    case "workouts":
      return Dumbbell;
    case "exercises":
      return List;
    case "volumeKg":
      return Weight;
    default:
      return Target;
  }
};

const metricColor = (metric: ObjectiveMetric): string => {
  switch (metric) {
    case "steps":
      return "#3B82F6";
    case "caloriesBurned":
      return "#EF4444";
    case "distanceKm":
      return "#10B981";
    case "activeMinutes":
      return "#F59E0B";
    case "workouts":
      return "#F97316";
    case "exercises":
      return "#06B6D4";
    case "volumeKg":
      return "#8B5CF6";
    default:
      return "#6B7280";
  }
};

function formatValue(value: number): string {
  if (Number.isInteger(value)) return value.toLocaleString();
  return value.toLocaleString(undefined, { maximumFractionDigits: 1 });
}

interface ObjectiveCardProps {
  objective: CustomGoalItem;
  onEdit: (objective: CustomGoalItem) => void;
  onDelete: (objectiveId: string) => void;
  onProgress: (objectiveId: string, currentValue: number) => void;
}

export const ObjectiveCard: React.FC<ObjectiveCardProps> = ({
  objective,
  onEdit,
  onDelete,
  onProgress,
}) => {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const [progressText, setProgressText] = useState("");
  const Icon = metricIcon(objective.metric);
  const color = metricColor(objective.metric);
  const current = objective.currentValue;
  const target = Math.max(0, objective.targetValue);
  const percent = Math.max(0, Math.min(100, objective.successRate));
  const remaining = Math.max(0, target - current);
  const title =
    objective.metric === "custom"
      ? objective.title
      : t(`gymbro.objectives.metrics.${objective.metric}`, objective.title);
  const unit =
    objective.metric === "custom"
      ? (objective.unit ?? "")
      : t(`gymbro.objectives.units.${objective.metric}`, objective.unit ?? "");
  const periodLabel = objective.recurrence
    ? t(`gymbro.objectives.recurrence.${objective.recurrence}`, objective.recurrence)
    : `${objective.startDate} – ${objective.endDate ?? objective.periodEnd}`;
  const statusLabel =
    objective.status === "achieved"
      ? t("gymbro.objectives.status.achieved", "Achieved")
      : objective.status === "expired"
        ? t("gymbro.objectives.status.expired", "Expired")
        : t("gymbro.objectives.status.active", "In progress");
  const statusColor =
    objective.status === "achieved"
      ? colors.success
      : objective.status === "expired"
        ? colors.warning
        : color;

  function submitProgress() {
    const value = Number(progressText.replace(",", ".").trim());
    if (!Number.isFinite(value) || value < 0) {
      console.error("Invalid objective progress", objective.id, progressText);
      return;
    }
    onProgress(objective.id, value);
    setProgressText("");
  }

  return (
    <View
      className="mx-4 mb-4 rounded-3xl p-6"
      style={{ backgroundColor: color + "0F" }}
    >
      <View className="mb-4 flex-row items-center justify-between">
        <View className="flex-1 flex-row items-center gap-3 pr-2">
          <View className="rounded-2xl p-2" style={{ backgroundColor: color + "1A" }}>
            <Icon size={20} color={color} />
          </View>
          <View className="flex-1">
            <Text
              className="text-lg font-semibold"
              style={{ color: colors.gymbro.foreground }}
              numberOfLines={1}
            >
              {title}
            </Text>
            <View className="flex-row items-center gap-2">
              <Calendar size={14} color={colors.gymbro.mutedForeground} />
              <Text
                className="text-sm"
                style={{ color: colors.gymbro.mutedForeground }}
                numberOfLines={1}
              >
                {periodLabel}
              </Text>
            </View>
          </View>
        </View>
        <View className="items-end gap-2">
          {objective.isAuto && (
            <View
              className="flex-row items-center gap-1 rounded-full px-2 py-1"
              style={{ backgroundColor: color + "1A" }}
            >
              <Activity size={12} color={color} />
              <Text className="text-xs font-semibold" style={{ color }}>
                {t("gymbro.objectives.auto", "Auto")}
              </Text>
            </View>
          )}
          <Text className="text-xs font-semibold" style={{ color: statusColor }}>
            {statusLabel}
          </Text>
        </View>
      </View>

      <View className="mb-4 flex-row items-end justify-between">
        <View className="flex-1 pr-2">
          <Text className="text-3xl font-extrabold" style={{ color }}>
            {formatValue(current)}
          </Text>
          <Text className="text-xs" style={{ color: colors.gymbro.mutedForeground }}>
            {t("gymbro.objectives.labels.current", "Current")}
            {unit ? ` • ${unit}` : ""}
          </Text>
        </View>
        <View className="flex-1 items-end pl-2">
          <Text
            className="text-2xl font-bold"
            style={{ color: colors.gymbro.foreground }}
          >
            {formatValue(target)}
          </Text>
          <Text className="text-xs" style={{ color: colors.gymbro.mutedForeground }}>
            {t("gymbro.objectives.labels.target", "Target")}
            {unit ? ` • ${unit}` : ""}
          </Text>
        </View>
      </View>

      <View
        className="mb-2 h-2 rounded-full"
        style={{ backgroundColor: colors.gymbro.background }}
      >
        <View
          className="h-2 rounded-full"
          style={{ backgroundColor: color, width: `${percent}%` }}
        />
      </View>
      <Text className="text-sm" style={{ color: colors.gymbro.mutedForeground }}>
        {t("gymbro.objectives.labels.percentComplete", "{percent}% complete", {
          percent: percent.toFixed(0),
        })}
        {" · "}
        {t("gymbro.objectives.labels.remaining", "Remaining")}: {formatValue(remaining)}
        {unit ? ` ${unit}` : ""}
      </Text>

      {!objective.isAuto && objective.status !== "expired" && (
        <View className="mt-4 flex-row items-center gap-2">
          <TextInput
            className="flex-1 rounded-xl px-3 py-3 text-base"
            style={{
              backgroundColor: colors.gymbro.background,
              color: colors.gymbro.foreground,
            }}
            placeholder={t("gymbro.objectives.labels.progressPlaceholder", "My progress")}
            placeholderTextColor={colors.gymbro.mutedForeground}
            keyboardType="decimal-pad"
            value={progressText}
            onChangeText={setProgressText}
          />
          <TouchableOpacity
            onPress={submitProgress}
            activeOpacity={0.85}
            className="rounded-full px-4 py-3"
            style={{ backgroundColor: colors.gymbro.primary }}
          >
            <Text
              className="text-sm font-semibold"
              style={{ color: colors.gymbro.primaryForeground }}
            >
              {t("gymbro.objectives.labels.update", "Update")}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View className="mt-4 flex-row gap-2">
        <TouchableOpacity
          className="flex-row items-center gap-1 rounded-xl px-3 py-2"
          style={{ backgroundColor: colors.gymbro.muted + "30" }}
          onPress={() => onEdit(objective)}
          accessibilityRole="button"
        >
          <Edit3 size={16} color={colors.gymbro.mutedForeground} />
          <Text className="text-xs" style={{ color: colors.gymbro.mutedForeground }}>
            {t("gymbro.common.edit", "Edit")}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-row items-center gap-1 rounded-xl px-3 py-2"
          style={{ backgroundColor: colors.gymbro.destructive + "1A" }}
          onPress={() => onDelete(objective.id)}
          accessibilityRole="button"
        >
          <Trash2 size={16} color={colors.gymbro.destructive} />
          <Text className="text-xs" style={{ color: colors.gymbro.destructive }}>
            {t("gymbro.common.delete", "Delete")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
