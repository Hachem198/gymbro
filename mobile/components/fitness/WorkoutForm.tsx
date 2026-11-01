import {
  type ACTIVITIES,
  type TARGET_INTENSITY,
} from "@/lib/config/fitness";
import { useThemeColors } from "@/contexts/ThemeContext";
import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import {
  DatePickerBottomSheet,
  type DatePickerBottomSheetRef,
} from "../ui/DatePickerBottomSheet";
import type { WorkoutFormData, WorkoutFormProps } from "../../lib/types/workout";
import {
  CollapsibleSection,
  DurationDistanceFields,
  IconInputField,
  InlineFields,
  IntensitySelector,
  WorkoutTypeSelector,
} from "./form";

export const WorkoutForm: React.FC<WorkoutFormProps> = ({
  onSubmit,
  onCancel,
  isLoading = false,
  initialData,
  fromCompletedExercise = false,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  const [formData, setFormData] = useState<WorkoutFormData>(
    initialData || {
      date: Date.now(),
      durationMin: 0,
    },
  );

  const [selectedDate, setSelectedDate] = useState(
    initialData ? new Date(initialData.date) : new Date(),
  );
  const [workoutType, setWorkoutType] = useState(
    initialData?.activityType || "running",
  );
  const [intensity, setIntensity] = useState(
    initialData?.intensity || "moderate",
  );
  const [steps, setSteps] = useState(initialData?.steps?.toString() || "");
  const [calories, setCalories] = useState(
    initialData?.caloriesBurned?.toString() || "",
  );
  const [notes, setNotes] = useState(initialData?.notes || "");
  const datePickerRef = useRef<DatePickerBottomSheetRef>(null);

  const [errors, setErrors] = useState<
    Partial<Record<keyof WorkoutFormData, string>>
  >({});

  const updateField = (
    field: keyof WorkoutFormData,
    value: string | number,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    setFormData((prev) => ({ ...prev, date: date.getTime() }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof WorkoutFormData, string>> = {};

    if (!formData.durationMin || formData.durationMin <= 0) {
      newErrors.durationMin = "Duration is required and must be greater than 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      // Map form data to match Convex schema
      const workoutData: WorkoutFormData = {
        ...formData,
        activityType: workoutType as (typeof ACTIVITIES)[number], // Map to Activity enum
        intensity: intensity as (typeof TARGET_INTENSITY)[number], // Map to TargetIntensity enum
        caloriesBurned: calories ? Number(calories) : undefined,
        steps: steps ? Number(steps) : undefined,
        notes: notes || undefined,
      };

      onSubmit(workoutData);
    }
  };

  return (
    <View className="flex-1 px-6 py-4">
      <View className="space-y-4">
        {/* Description for completed exercise */}
        {fromCompletedExercise && (
          <View
            className="mb-4 rounded-xl p-4"
            style={{ backgroundColor: colors.fitnessBuddy.muted }}
          >
            <Text
              className="text-sm leading-5"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              <Text style={{ color: "#10B981", fontWeight: "600" }}>
                {t("fitnessBuddy.workoutForm.bravoMessage")}{" "}
              </Text>
              {t("fitnessBuddy.workoutForm.saveStatsMessage")}
            </Text>
          </View>
        )}

        {/* Workout Type Selector */}
        <WorkoutTypeSelector
          selectedType={workoutType}
          onTypeChange={setWorkoutType}
          disabled={isLoading}
        />

        {/* Duration and Distance - Inline */}
        <DurationDistanceFields
          durationValue={formData.durationMin}
          onDurationChange={(value) => updateField("durationMin", value)}
          distanceValue={formData.distanceKm}
          onDistanceChange={(value) => updateField("distanceKm", value || 0)}
          disabled={isLoading}
          durationError={errors.durationMin}
          distanceError={errors.distanceKm}
        />

        {/* Steps and Calories - Inline */}
        <InlineFields
          stepsValue={steps}
          onStepsChange={setSteps}
          caloriesValue={calories}
          onCaloriesChange={setCalories}
          disabled={isLoading}
        />

        {/* Advanced Measures - Collapsible */}
        <CollapsibleSection
          title={t(
            "fitnessBuddy.workoutForm.advancedMeasures",
            "Mesures avancées",
          )}
        >
          {/* Intensity Selector */}
          <IntensitySelector
            selectedIntensity={intensity}
            onIntensityChange={setIntensity}
            disabled={isLoading}
          />
          <IconInputField
            label={t(
              "fitnessBuddy.workoutForm.heartRateAvg",
              "Average Heart Rate (bpm)",
            )}
            value={formData.heartRateAvg}
            onChange={(value) => updateField("heartRateAvg", Number(value))}
            placeholder="120"
            icon="heart-outline"
            error={errors.heartRateAvg}
            disabled={isLoading}
          />

          <IconInputField
            label={t(
              "fitnessBuddy.workoutForm.heartRateMax",
              "Max Heart Rate (bpm)",
            )}
            value={formData.heartRateMax}
            onChange={(value) => updateField("heartRateMax", Number(value))}
            placeholder="150"
            icon="heart-outline"
            error={errors.heartRateMax}
            disabled={isLoading}
          />

          <IconInputField
            label={t(
              "fitnessBuddy.workoutForm.averageSpeed",
              "Average Speed (km/h)",
            )}
            value={formData.averageSpeed}
            onChange={(value) => updateField("averageSpeed", Number(value))}
            placeholder="10"
            icon="speedometer-outline"
            error={errors.averageSpeed}
            disabled={isLoading}
          />

          {/* Notes */}
          <IconInputField
            label={t("fitnessBuddy.workoutForm.notes", "Notes")}
            value={notes}
            onChange={(value) => setNotes(value.toString())}
            placeholder={t(
              "fitnessBuddy.workoutForm.notesPlaceholder",
              "How did it go?",
            )}
            icon="file-text"
            error={errors.notes}
            disabled={isLoading}
          />
        </CollapsibleSection>
      </View>

      {/* Action Buttons */}
      <View className="flex-row gap-3">
        <TouchableOpacity
          className="flex-1 rounded-lg border p-4"
          style={{
            borderColor: colors.fitnessBuddy.border,
            backgroundColor: colors.fitnessBuddy.background,
          }}
          onPress={onCancel}
          disabled={isLoading}
          activeOpacity={0.7}
        >
          <Text
            className="text-center text-base font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("common.cancel", "Annuler")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-1 rounded-lg p-4"
          style={{
            backgroundColor: colors.fitnessBuddy.primary,
            opacity: !formData.durationMin || isLoading ? 0.5 : 1,
          }}
          onPress={handleSubmit}
          disabled={!formData.durationMin || isLoading}
          activeOpacity={0.7}
        >
          <Text
            className="text-center text-base font-semibold"
            style={{ color: colors.fitnessBuddy.primaryForeground }}
          >
            {isLoading
              ? t("fitnessBuddy.workoutForm.saving", "Saving...")
              : t("fitnessBuddy.workoutForm.save", "Enregistrer la séance")}
          </Text>
        </TouchableOpacity>
      </View>

      <DatePickerBottomSheet
        ref={datePickerRef}
        title={t("fitnessBuddy.workoutForm.date", "Date")}
        mode="date"
        value={selectedDate}
        onApply={handleDateChange}
        cancelLabel={t("common.cancel", "Cancel")}
        applyLabel={t("common.apply", "Apply")}
      />

      <View className="h-24" />
    </View>
  );
};

export default WorkoutForm;
