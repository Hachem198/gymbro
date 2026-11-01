import { Icon } from "../ui/Icon";
import React, { useState, useEffect, useMemo } from "react";
import { TouchableOpacity, View, Text } from "react-native";
import { useThemeColors } from "../../contexts/ThemeContext";
import type { FitnessChallenge } from "@/lib/types/fitness";
import { GridSelector } from "./form/GridSelector";
import { IconInputField } from "./form/IconInputField";
import { useTranslation } from "react-i18next";

interface ChallengeFormProps {
  challenge?: FitnessChallenge;
  onSubmit: (data: {
    period: FitnessChallenge["period"];
    type: FitnessChallenge["type"];
    targetNumber: number;
    active: boolean;
  }) => void;
  onCancel: () => void;
}

export const ChallengeForm: React.FC<ChallengeFormProps> = ({
  challenge,
  onSubmit,
  onCancel,
}) => {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const [selectedType, setSelectedType] = useState<string>(
    challenge?.type || "steps",
  );
  const [selectedPeriod, setSelectedPeriod] = useState<string>(
    challenge?.period || "daily",
  );
  const [targetNumber, setTargetNumber] = useState(
    challenge?.targetNumber?.toString() || "",
  );

  const challengeTypeOptions = useMemo(
    () => [
      {
        id: "steps",
        label: t("fitnessBuddy.challenge.types.steps", "Steps"),
        icon: "footsteps-outline",
      },
      {
        id: "caloriesBurned",
        label: t("fitnessBuddy.challenge.types.caloriesBurned", "Calories"),
        icon: "flame-outline",
      },
      {
        id: "distanceKm",
        label: t("fitnessBuddy.challenge.types.distanceKm", "Distance"),
        icon: "map-outline",
      },
      {
        id: "durationMin",
        label: t("fitnessBuddy.challenge.types.durationMin", "Duration"),
        icon: "time-outline",
      },
      {
        id: "walks",
        label: t("fitnessBuddy.challenge.types.walks", "Walks"),
        icon: "walk-outline",
      },
      {
        id: "runs",
        label: t("fitnessBuddy.challenge.types.runs", "Runs"),
        icon: "fitness-outline",
      },
      {
        id: "activities",
        label: t("fitnessBuddy.challenge.types.activities", "Activities"),
        icon: "list-outline",
      },
      {
        id: "workouts",
        label: t("fitnessBuddy.challenge.types.workouts", "Workouts"),
        icon: "barbell-outline",
      },
    ],
    [t],
  );

  const periodOptions = useMemo(
    () => [
      {
        id: "daily",
        label: t("fitnessBuddy.challenge.periods.daily", "Daily"),
        icon: "sunny-outline",
      },
      {
        id: "weekly",
        label: t("fitnessBuddy.challenge.periods.weekly", "Weekly"),
        icon: "calendar-outline",
      },
      {
        id: "monthly",
        label: t("fitnessBuddy.challenge.periods.monthly", "Monthly"),
        icon: "calendar-number-outline",
      },
    ],
    [t],
  );

  // Update form state when challenge prop changes
  useEffect(() => {
    if (challenge) {
      setSelectedType(challenge.type);
      setSelectedPeriod(challenge.period);
      setTargetNumber(challenge.targetNumber.toString());
    } else {
      // Reset to defaults when creating new challenge
      setSelectedType("steps");
      setSelectedPeriod("daily");
      setTargetNumber("");
    }
  }, [challenge]);

  const handleTargetChange = (value: string | number) => {
    setTargetNumber(value.toString());
  };

  const handleSubmit = () => {
    const numTarget = parseFloat(targetNumber);
    if (isNaN(numTarget) || numTarget <= 0) {
      return;
    }

    onSubmit({
      period: selectedPeriod as FitnessChallenge["period"],
      type: selectedType as FitnessChallenge["type"],
      targetNumber: numTarget,
      active: true, // Always active by default
    });
  };

  const isFormValid = targetNumber && parseFloat(targetNumber) > 0;

  return (
    <View className="flex-1">
      <View
        className="px-6 pb-2 pt-4"
        style={{ borderBottomColor: colors.fitnessBuddy.border }}
      >
        <View className="flex-row items-center gap-8">
          <TouchableOpacity
            onPress={onCancel}
            className="flex-row items-center"
            activeOpacity={0.7}
            accessible
            accessibilityRole="button"
            accessibilityLabel={t("fitnessBuddy.common.back", "Back")}
          >
            <Icon name="chevron-back"
              size={24}
              color={colors.fitnessBuddy.foreground}
            />
            <Text
              className="ml-1 text-base font-medium"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {t("fitnessBuddy.common.back", "Back")}
            </Text>
          </TouchableOpacity>
          <Text
            className="text-lg font-bold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {challenge
              ? t("fitnessBuddy.challenge.form.editTitle", "Edit Challenge")
              : t("fitnessBuddy.challenge.form.newTitle", "New Challenge")}
          </Text>
        </View>
      </View>

      <View className="flex-1 px-6 pt-4">
        <View>
          {/* Period */}
          <GridSelector
            label={t("fitnessBuddy.challenge.form.periodLabel", "Period")}
            options={periodOptions}
            selectedValue={selectedPeriod}
            onValueChange={setSelectedPeriod}
            columns={3}
          />

          {/* Challenge Type */}
          <GridSelector
            label={t("fitnessBuddy.challenge.form.typeLabel", "Challenge Type")}
            options={challengeTypeOptions}
            selectedValue={selectedType}
            onValueChange={setSelectedType}
            columns={4}
          />

          {/* Target Number */}
          <IconInputField
            label={t(
              "fitnessBuddy.challenge.form.targetLabel",
              "Target Number",
            )}
            value={targetNumber}
            onChange={handleTargetChange}
            placeholder={t(
              "fitnessBuddy.challenge.form.targetPlaceholder",
              "Enter target number",
            )}
            icon="bonfire-outline"
            required
          />

          {/* Action Buttons */}
          <View className="mb-8 flex-row gap-3">
            <TouchableOpacity
              className="flex-1 rounded-2xl p-4"
              style={{ backgroundColor: colors.fitnessBuddy.muted + "40" }}
              onPress={onCancel}
            >
              <Text
                className="text-center text-base font-medium"
                style={{ color: colors.fitnessBuddy.mutedForeground }}
              >
                {t("fitnessBuddy.common.cancel", "Cancel")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 rounded-2xl p-4"
              style={{
                backgroundColor: isFormValid
                  ? colors.fitnessBuddy.primary
                  : colors.fitnessBuddy.muted,
              }}
              onPress={handleSubmit}
              disabled={!isFormValid}
            >
              <Text
                className="text-center text-base font-medium"
                style={{
                  color: isFormValid
                    ? colors.fitnessBuddy.foreground
                    : colors.fitnessBuddy.mutedForeground,
                }}
              >
                {challenge
                  ? t("fitnessBuddy.challenge.form.updateButton", "Update")
                  : t("fitnessBuddy.challenge.form.createButton", "Create")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};
