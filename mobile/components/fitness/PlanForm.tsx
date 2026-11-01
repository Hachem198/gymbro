import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { HorizontalScrollableView } from "@/components/ui/HorizontalScrollableView";
import { Icon, type LucideIconName } from "../ui/Icon";
import { useTranslation } from "react-i18next";
import { useThemeColors } from "@/contexts/ThemeContext";
import { InputField } from "./form/InputField";
import { SelectField } from "./form/SelectField";
import { BodyPartsSelector } from "./BodyPartsSelector";
import {
  ENVIRONMENTS,
  EQUIPMENTS,
  Environment,
  Equipment,
  Goal,
  Level,
} from "@/lib/config/fitness";
import type { PlanFormData } from "@/hooks/useAddPlanForm";
import type { LucideIcon } from "lucide-react-native/dist/lucide-react-native";
import Bike from "lucide-react-native/dist/esm/icons/bike";
import Circle from "lucide-react-native/dist/esm/icons/circle";
import CircleDot from "lucide-react-native/dist/esm/icons/circle-dot";
import Cog from "lucide-react-native/dist/esm/icons/cog";
import Dumbbell from "lucide-react-native/dist/esm/icons/dumbbell";
import Gauge from "lucide-react-native/dist/esm/icons/gauge";
import Hammer from "lucide-react-native/dist/esm/icons/hammer";
import Infinity from "lucide-react-native/dist/esm/icons/infinity";
import Link from "lucide-react-native/dist/esm/icons/link";
import PersonStanding from "lucide-react-native/dist/esm/icons/person-standing";
import Weight from "lucide-react-native/dist/esm/icons/weight";

interface PlanFormProps {
  data: PlanFormData;
  onDataChange: (field: keyof PlanFormData, value: string | string[]) => void;
}

const sanitizeKey = (value: string) =>
  value.replace(/[^a-z0-9]+/gi, "_").toLowerCase();

const humanize = (value: string) =>
  value
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/^./, (str) => str.toUpperCase());

const equipmentIconMap: Partial<Record<Equipment, LucideIcon>> = {
  [Equipment.DUMBBELL]: Dumbbell,
  [Equipment.KETTLEBELL]: Weight,
  [Equipment.BARBELL]: Weight,
  [Equipment.EZ_BARBELL]: Weight,
  [Equipment.OLYMPIC_BARBELL]: Weight,
  [Equipment.TRAP_BAR]: Weight,
  [Equipment.WEIGHTED]: Weight,
  [Equipment.STATIONARY_BIKE]: Bike,
  [Equipment.STEPMILL_MACHINE]: Gauge,
  [Equipment.ELLIPTICAL_MACHINE]: Gauge,
  [Equipment.UPPER_BODY_ERGOMETER]: Gauge,
  [Equipment.SLED_MACHINE]: Gauge,
  [Equipment.SMITH_MACHINE]: Cog,
  [Equipment.LEVERAGE_MACHINE]: Cog,
  [Equipment.ASSISTED]: Cog,
  [Equipment.SKIERG_MACHINE]: Gauge,
  [Equipment.WHEEL_ROLLER]: CircleDot,
  [Equipment.ROLLER]: CircleDot,
  [Equipment.BOSU_BALL]: Circle,
  [Equipment.STABILITY_BALL]: Circle,
  [Equipment.MEDICINE_BALL]: Circle,
  [Equipment.TIRE]: Circle,
  [Equipment.HAMMER]: Hammer,
  [Equipment.ROPE]: Infinity,
  [Equipment.RESISTANCE_BAND]: Link,
  [Equipment.BAND]: Link,
  [Equipment.CABLE]: Link,
  [Equipment.BODY_WEIGHT]: PersonStanding,
};

export const PlanForm: React.FC<PlanFormProps> = ({ data, onDataChange }) => {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const environmentOptions = useMemo(
    () =>
      ENVIRONMENTS.map((env) => ({
        id: env,
        label: t(`fitnessBuddy.addPlan.environments.${env}`, humanize(env)),
        icon:
          env === Environment.HOME
            ? "home-outline"
            : env === Environment.GYM
              ? "fitness-outline"
              : "leaf-outline",
      })),
    [t],
  );

  const equipmentOptions = useMemo(
    () =>
      EQUIPMENTS.map((equipment) => ({
        id: equipment,
        label: t(
          `fitnessBuddy.addPlan.equipment.${sanitizeKey(equipment)}`,
          humanize(equipment),
        ),
        IconComponent: equipmentIconMap[equipment] ?? Dumbbell,
      })),
    [t],
  );

  const goalOptions = useMemo(
    () => [
      {
        value: Goal.CARDIO_EXERCISE_FOR_FAT_LOSS,
        label: t(
          "fitnessBuddy.addPlan.goalOptions.CARDIO_EXERCISE_FOR_FAT_LOSS",
          "Cardio for Fat Loss",
        ),
      },
      {
        value: Goal.STRENGTH_TRAINING_FOR_MUSCLE_GAIN,
        label: t(
          "fitnessBuddy.addPlan.goalOptions.STRENGTH_TRAINING_FOR_MUSCLE_GAIN",
          "Strength for Muscle Gain",
        ),
      },
      {
        value: Goal.HIGH_INTENSITY_INTERVAL_TRAINING_FOR_FAT_LOSS,
        label: t(
          "fitnessBuddy.addPlan.goalOptions.HIGH_INTENSITY_INTERVAL_TRAINING_FOR_FAT_LOSS",
          "HIIT for Fat Loss",
        ),
      },
      {
        value: Goal.FUNCTIONAL_TRAINING_FOR_OVERALL_FITNESS,
        label: t(
          "fitnessBuddy.addPlan.goalOptions.FUNCTIONAL_TRAINING_FOR_OVERALL_FITNESS",
          "Functional Training",
        ),
      },
    ],
    [t],
  );

  const levelOptions = useMemo(
    () => [
      {
        value: Level.BEGINNER,
        label: t("fitnessBuddy.addPlan.levelOptions.beginner", "Beginner"),
      },
      {
        value: Level.INTERMEDIATE,
        label: t(
          "fitnessBuddy.addPlan.levelOptions.intermediate",
          "Intermediate",
        ),
      },
      {
        value: Level.ADVANCED,
        label: t("fitnessBuddy.addPlan.levelOptions.advanced", "Advanced"),
      },
    ],
    [t],
  );

  const sessionsPerWeekOptions = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const count = index + 1;
        return {
          value: String(count),
          label: t("fitnessBuddy.addPlan.sessionsPerWeekOption", {
            count,
            defaultValue: `${count} sessions`,
          }),
        };
      }),
    [t],
  );

  const durationOptions = useMemo(
    () =>
      [4, 8, 12, 16, 24].map((weeks) => ({
        value: String(weeks),
        label: t("fitnessBuddy.addPlan.durationOption", {
          count: weeks,
          weeks,
          defaultValue: `${weeks} weeks`,
        }),
      })),
    [t],
  );

  const handleEnvironmentChange = (environment: Environment) => {
    const currentEnvironments = data.environments || [];
    const newEnvironments = currentEnvironments.includes(environment)
      ? currentEnvironments.filter((env) => env !== environment)
      : [...currentEnvironments, environment];
    onDataChange("environments", newEnvironments);
  };

  const handleEquipmentChange = (equipment: Equipment) => {
    const currentEquipments = data.equipments || [];
    const newEquipments = currentEquipments.includes(equipment)
      ? currentEquipments.filter((eq) => eq !== equipment)
      : [...currentEquipments, equipment];
    onDataChange("equipments", newEquipments);
  };

  return (
    <View className="flex-1 px-6 py-4">
      <View style={{ gap: 16 }}>
        {/* Goal */}
        <SelectField
          label={t("fitnessBuddy.addPlan.goalLabel", "Goal")}
          value={data.goal}
          onChange={(value) => onDataChange("goal", value as string)}
          options={goalOptions}
          placeholder={t(
            "fitnessBuddy.addPlan.goalPlaceholder",
            "Select your goal",
          )}
          required
        />

        {/* Environments - Grid Selector */}
        <View className="mb-6">
          <Text
            className="mb-4 text-base font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.addPlan.environmentsLabel", "Environments")}
            <Text style={{ color: colors.fitnessBuddy.destructive }}> *</Text>
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {environmentOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                className="min-w-[30%] flex-1 rounded-2xl p-3"
                style={{
                  backgroundColor: data.environments?.includes(option.id)
                    ? colors.fitnessBuddy.primary + "20"
                    : colors.fitnessBuddy.card,
                  outlineWidth: data.environments?.includes(option.id) ? 1 : 0,
                  outlineColor: data.environments?.includes(option.id)
                    ? colors.fitnessBuddy.primary
                    : "transparent",
                }}
                onPress={() => handleEnvironmentChange(option.id)}
                activeOpacity={0.7}
              >
                <View className="items-center">
                  <Icon name={option.icon}
                    size={20}
                    color={
                      data.environments?.includes(option.id)
                        ? colors.fitnessBuddy.primary
                        : colors.fitnessBuddy.mutedForeground
                    }
                  />
                  <Text
                    className="mt-1 text-center text-xs font-medium"
                    style={{
                      color: data.environments?.includes(option.id)
                        ? colors.fitnessBuddy.primary
                        : colors.fitnessBuddy.foreground,
                    }}
                  >
                    {option.label}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Body Parts */}
        <BodyPartsSelector
          selectedParts={data.bodyParts || []}
          onPartsChange={(parts) => onDataChange("bodyParts", parts)}
          label={t(
            "fitnessBuddy.addPlan.bodyPartsLabel",
            "Body parts to target",
          )}
        />

        {/* Equipment - Horizontal Scroll */}
        <View className="mb-6">
          <Text
            className="mb-4 text-base font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.addPlan.equipmentLabel", "Available equipment")}
          </Text>
          <HorizontalScrollableView
            showsHorizontalScrollIndicator={false}
            className="flex-row"
            contentContainerStyle={{ gap: 8 }}
          >
            {equipmentOptions.map((option) => {
              const EquipmentIcon = option.IconComponent;
              const isSelected = data.equipments?.includes(option.id);
              return (
                <TouchableOpacity
                  key={option.id}
                  className="rounded-2xl px-4 py-3"
                  style={{
                    backgroundColor: isSelected
                      ? colors.fitnessBuddy.primary + "20"
                      : colors.fitnessBuddy.card,
                    borderWidth: isSelected ? 1 : 0,
                    borderColor: isSelected
                      ? colors.fitnessBuddy.primary
                      : "transparent",
                  }}
                  onPress={() => handleEquipmentChange(option.id)}
                  activeOpacity={0.7}
                >
                  <View className="flex-row items-center">
                    <EquipmentIcon
                      size={16}
                      color={
                        isSelected
                          ? colors.fitnessBuddy.primary
                          : colors.fitnessBuddy.mutedForeground
                      }
                      style={{ marginRight: 6 }}
                    />
                    <Text
                      className="text-xs font-medium"
                      style={{
                        color: isSelected
                          ? colors.fitnessBuddy.primary
                          : colors.fitnessBuddy.foreground,
                      }}
                    >
                      {option.label}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </HorizontalScrollableView>
        </View>

        {/* Advanced Options Toggle */}
        <TouchableOpacity
          onPress={() => setShowAdvanced(!showAdvanced)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 12,
            borderRadius: 12,
            marginBottom: 8,
            borderColor: colors.fitnessBuddy.border,
          }}
        >
          <Text
            style={{
              color: colors.fitnessBuddy.foreground,
              fontSize: 16,
              fontWeight: "600",
            }}
          >
            {t("fitnessBuddy.addPlan.advancedOptions", "Advanced Options")}
          </Text>
          <Icon name={showAdvanced ? "chevron-up" : "chevron-down"}
            size={20}
            color={colors.fitnessBuddy.mutedForeground}
          />
        </TouchableOpacity>

        {/* Advanced Options */}
        {showAdvanced && (
          <View style={{ gap: 16 }}>
            {/* Sessions Per Week */}
            <SelectField
              label={t(
                "fitnessBuddy.addPlan.sessionsPerWeekLabel",
                "Sessions per week",
              )}
              value={data.sessionsPerWeek}
              onChange={(value) =>
                onDataChange("sessionsPerWeek", value as string)
              }
              options={sessionsPerWeekOptions}
              placeholder={t(
                "fitnessBuddy.addPlan.sessionsPerWeekPlaceholder",
                "Select sessions per week",
              )}
            />

            {/* Fitness Level */}
            <SelectField
              label={t("fitnessBuddy.addPlan.levelLabel", "Fitness level")}
              value={data.level}
              onChange={(value) => onDataChange("level", value as string)}
              options={levelOptions}
              placeholder={t(
                "fitnessBuddy.addPlan.levelPlaceholder",
                "Select your level",
              )}
            />

            {/* Duration */}
            <SelectField
              label={t("fitnessBuddy.addPlan.durationLabel", "Plan duration")}
              value={data.duration}
              onChange={(value) => onDataChange("duration", value as string)}
              options={durationOptions}
              placeholder={t(
                "fitnessBuddy.addPlan.durationPlaceholder",
                "Select duration",
              )}
            />

            {/* Notes */}
            <InputField
              label={t("fitnessBuddy.addPlan.notesLabel", "Notes (optional)")}
              value={data.notes}
              onChange={(text) => onDataChange("notes", text as string)}
              placeholder={t(
                "fitnessBuddy.addPlan.notesPlaceholder",
                "Any specific requirements or preferences...",
              )}
            />
          </View>
        )}
      </View>
    </View>
  );
};
