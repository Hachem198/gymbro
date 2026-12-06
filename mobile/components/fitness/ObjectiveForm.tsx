import { Icon } from "../ui/Icon";
import type { CustomGoalItem, ObjectiveMetric, ObjectiveRecurrence } from "@gymbro/models";
import React, { useEffect, useMemo, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColors } from "../../contexts/ThemeContext";
import { GridSelector } from "./form/GridSelector";
import { IconInputField } from "./form/IconInputField";

export type ObjectiveDraft = {
  metric: ObjectiveMetric;
  title: string;
  unit: string;
  targetValue: number;
  mode: "range" | "recurring";
  windowDays: 7 | 30 | 90;
  recurrence: ObjectiveRecurrence;
};

const METRICS: ObjectiveMetric[] = [
  "steps",
  "caloriesBurned",
  "distanceKm",
  "activeMinutes",
  "workouts",
  "exercises",
  "volumeKg",
  "custom",
];

const WINDOW_DAYS = [7, 30, 90] as const;

function windowDaysOf(objective: CustomGoalItem): 7 | 30 | 90 {
  if (!objective.endDate) return 30;
  const start = Date.parse(`${objective.startDate}T00:00:00Z`);
  const end = Date.parse(`${objective.endDate}T00:00:00Z`);
  const days = Math.round((end - start) / 86_400_000);
  if (days === 7 || days === 30 || days === 90) return days;
  return 30;
}

interface ObjectiveFormProps {
  objective?: CustomGoalItem;
  onSubmit: (draft: ObjectiveDraft) => void;
  onCancel: () => void;
}

export const ObjectiveForm: React.FC<ObjectiveFormProps> = ({
  objective,
  onSubmit,
  onCancel,
}) => {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const [metric, setMetric] = useState<ObjectiveMetric>(objective?.metric ?? "steps");
  const [title, setTitle] = useState(objective?.metric === "custom" ? objective.title : "");
  const [unit, setUnit] = useState(objective?.metric === "custom" ? (objective.unit ?? "") : "");
  const [target, setTarget] = useState(
    objective ? String(objective.targetValue) : "",
  );
  const [mode, setMode] = useState<"range" | "recurring">(
    objective?.recurrence ? "recurring" : "range",
  );
  const [windowDays, setWindowDays] = useState<7 | 30 | 90>(
    objective ? windowDaysOf(objective) : 30,
  );
  const [recurrence, setRecurrence] = useState<ObjectiveRecurrence>(
    objective?.recurrence ?? "weekly",
  );

  useEffect(() => {
    if (!objective) {
      setMetric("steps");
      setTitle("");
      setUnit("");
      setTarget("");
      setMode("range");
      setWindowDays(30);
      setRecurrence("weekly");
      return;
    }
    setMetric(objective.metric);
    setTitle(objective.metric === "custom" ? objective.title : "");
    setUnit(objective.metric === "custom" ? (objective.unit ?? "") : "");
    setTarget(String(objective.targetValue));
    setMode(objective.recurrence ? "recurring" : "range");
    setWindowDays(windowDaysOf(objective));
    setRecurrence(objective.recurrence ?? "weekly");
  }, [objective]);

  const metricOptions = useMemo(
    () =>
      METRICS.map((id) => ({
        id,
        label: t(`gymbro.objectives.metrics.${id}`, id),
        icon:
          id === "steps"
            ? "footsteps-outline"
            : id === "caloriesBurned"
              ? "flame-outline"
              : id === "distanceKm"
                ? "map-outline"
                : id === "activeMinutes"
                  ? "time-outline"
                  : id === "workouts"
                    ? "barbell-outline"
                    : id === "exercises"
                      ? "list-outline"
                      : id === "volumeKg"
                        ? "fitness-outline"
                        : "flag-outline",
      })),
    [t],
  );

  const dayOptions = useMemo(
    () =>
      WINDOW_DAYS.map((days) => ({
        id: String(days),
        label: t("gymbro.objectives.form.days", "{count} days", { count: days }),
        icon: "calendar-outline",
      })),
    [t],
  );

  const recurrenceOptions = useMemo(
    () =>
      (["daily", "weekly", "monthly"] as const).map((id) => ({
        id,
        label: t(`gymbro.objectives.recurrence.${id}`, id),
        icon:
          id === "daily"
            ? "sunny-outline"
            : id === "weekly"
              ? "calendar-outline"
              : "calendar-number-outline",
      })),
    [t],
  );

  const parsedTarget = Number(target.replace(",", "."));
  const isFormValid =
    Number.isFinite(parsedTarget) &&
    parsedTarget > 0 &&
    (metric !== "custom" || title.trim() !== "");

  const handleSubmit = () => {
    if (!isFormValid) return;
    console.log("Objective form submitted", metric, mode);
    onSubmit({
      metric,
      title: title.trim(),
      unit: unit.trim(),
      targetValue: parsedTarget,
      mode,
      windowDays,
      recurrence,
    });
  };

  return (
    <View className="flex-1">
      <View className="px-6 pb-2 pt-4">
        <View className="flex-row items-center gap-8">
          <TouchableOpacity
            onPress={onCancel}
            className="flex-row items-center"
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={t("gymbro.common.back", "Back")}
          >
            <Icon name="chevron-back" size={24} color={colors.gymbro.foreground} />
            <Text
              className="ml-1 text-base font-medium"
              style={{ color: colors.gymbro.foreground }}
            >
              {t("gymbro.common.back", "Back")}
            </Text>
          </TouchableOpacity>
          <Text
            className="text-lg font-bold"
            style={{ color: colors.gymbro.foreground }}
          >
            {objective
              ? t("gymbro.objectives.form.editTitle", "Edit objective")
              : t("gymbro.objectives.form.newTitle", "New objective")}
          </Text>
        </View>
      </View>

      <View className="flex-1 px-6 pt-4">
        <GridSelector
          label={t("gymbro.objectives.form.metricLabel", "What to track")}
          options={metricOptions}
          selectedValue={metric}
          onValueChange={(value) => setMetric(value as ObjectiveMetric)}
          columns={2}
        />

        <Text
          className="mb-2 text-base font-semibold"
          style={{ color: colors.gymbro.foreground }}
        >
          {t("gymbro.objectives.form.windowLabel", "Window")}
        </Text>
        <View className="mb-4 flex-row gap-2">
          {(
            [
              ["range", t("gymbro.objectives.form.range", "Period")],
              ["recurring", t("gymbro.objectives.form.recurring", "Recurring")],
            ] as const
          ).map(([id, label]) => (
            <TouchableOpacity
              key={id}
              onPress={() => setMode(id)}
              activeOpacity={0.8}
              className="rounded-full px-4 py-2"
              style={{
                backgroundColor:
                  mode === id ? colors.gymbro.primary : colors.gymbro.card,
              }}
            >
              <Text
                className="text-sm font-semibold"
                style={{
                  color:
                    mode === id
                      ? colors.gymbro.primaryForeground
                      : colors.gymbro.foreground,
                }}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {mode === "range" ? (
          <GridSelector
            label={t("gymbro.objectives.form.periodLabel", "Length")}
            options={dayOptions}
            selectedValue={String(windowDays)}
            onValueChange={(value) => setWindowDays(Number(value) as 7 | 30 | 90)}
            columns={3}
          />
        ) : (
          <GridSelector
            label={t("gymbro.objectives.form.recurrenceLabel", "Repeats")}
            options={recurrenceOptions}
            selectedValue={recurrence}
            onValueChange={(value) => setRecurrence(value as ObjectiveRecurrence)}
            columns={3}
          />
        )}

        {metric === "custom" && (
          <>
            <IconInputField
              label={t("gymbro.objectives.form.titleLabel", "Name")}
              value={title}
              onChange={(value) => setTitle(String(value))}
              placeholder={t("gymbro.objectives.form.titlePlaceholder", "e.g. Read")}
              icon="create-outline"
              required
            />
            <IconInputField
              label={t("gymbro.objectives.form.unitLabel", "Unit (optional)")}
              value={unit}
              onChange={(value) => setUnit(String(value))}
              placeholder={t("gymbro.objectives.form.unitPlaceholder", "pages")}
              icon="pricetag"
            />
          </>
        )}

        <IconInputField
          label={t("gymbro.objectives.form.targetLabel", "Target")}
          value={target}
          onChange={(value) => setTarget(String(value))}
          placeholder={t("gymbro.objectives.form.targetPlaceholder", "10000")}
          icon="flag-outline"
          required
        />

        <View className="mb-8 flex-row gap-3">
          <TouchableOpacity
            className="flex-1 rounded-2xl p-4"
            style={{ backgroundColor: colors.gymbro.muted + "40" }}
            onPress={onCancel}
          >
            <Text
              className="text-center text-base font-medium"
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {t("gymbro.common.cancel", "Cancel")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 rounded-2xl p-4"
            style={{
              backgroundColor: isFormValid
                ? colors.gymbro.primary
                : colors.gymbro.muted,
            }}
            onPress={handleSubmit}
            disabled={!isFormValid}
          >
            <Text
              className="text-center text-base font-medium"
              style={{
                color: isFormValid
                  ? colors.gymbro.primaryForeground
                  : colors.gymbro.mutedForeground,
              }}
            >
              {objective
                ? t("gymbro.objectives.form.updateButton", "Update")
                : t("gymbro.objectives.form.createButton", "Create")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};
