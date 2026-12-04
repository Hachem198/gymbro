import { useState, useCallback } from "react";
import type { WorkoutFormData } from "../lib/types/workout";
import { computeDerivedWorkoutMetrics } from "../utils/computeDerivedWorkoutMetrics";
import type { DerivedMetrics } from "../utils/computeDerivedWorkoutMetrics";
import { useTranslation } from "react-i18next";
import { useFitnessStore } from "../lib/fitness-store";

interface UseWorkoutFormProps {
  onSuccess?: () => void;
  onError?: (error: string) => void;
  initialView?: "menu" | "manual" | "loading" | "review";
}

interface UseWorkoutFormReturn {
  isSubmitting: boolean;
  handleSubmit: (workout: WorkoutFormData) => Promise<void>;
  handleImageSelection: (files: unknown[]) => Promise<void>;
  currentView: "menu" | "manual" | "loading" | "review";
  setCurrentView: (view: "menu" | "manual" | "loading" | "review") => void;
  showConfirmation: boolean;
  confirmationData: {
    originalData: WorkoutFormData;
    computedData: DerivedMetrics;
  } | null;
  handleConfirmSubmit: (useComputed: boolean) => Promise<void>;
  handleCancelConfirmation: () => void;
}

export const useWorkoutForm = ({
  onSuccess,
  onError,
  initialView = "menu",
}: UseWorkoutFormProps = {}): UseWorkoutFormReturn => {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentView, setCurrentView] = useState<
    "menu" | "manual" | "loading" | "review"
  >(initialView);
  const [appliedInitialView, setAppliedInitialView] = useState(initialView);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmationData, setConfirmationData] = useState<{
    originalData: WorkoutFormData;
    computedData: DerivedMetrics;
  } | null>(null);
  const profile = useFitnessStore((state) => state.profile);
  const createWorkout = useFitnessStore((state) => state.createWorkout);

  // Same render as the prop change, so the sheet opens on the form
  // instead of the menu. An effect is one frame late and gorhom closes
  // the sheet when its snap points change mid-open.
  if (initialView !== appliedInitialView) {
    console.log("Workout sheet view synced", { initialView });
    setAppliedInitialView(initialView);
    setCurrentView(initialView);
  }

  const submitWorkout = useCallback(
    async (
      workout: WorkoutFormData,
      derived: DerivedMetrics,
      useComputed: boolean,
    ) => {
      try {
        setIsSubmitting(true);
        setCurrentView("loading");

        const toSubmit: WorkoutFormData = {
          ...workout,
          caloriesBurned:
            useComputed && !workout.caloriesBurned
              ? derived.caloriesBurned
              : workout.caloriesBurned,
          steps: useComputed && !workout.steps ? derived.steps : workout.steps,
          distanceKm:
            useComputed && !workout.distanceKm
              ? derived.distanceKm
              : workout.distanceKm,
        };

        console.log("Submitting workout:", toSubmit);
        const workoutId = createWorkout({
          ...toSubmit,
        });
        console.log("Workout created successfully with ID:", workoutId);
        onSuccess?.();
      } catch (error: unknown) {
        onError?.(
          t("gymbro.errors.saveWorkout", "Failed to save workout"),
        );
        console.error("Error submitting workout:", error);
      } finally {
        setIsSubmitting(false);
        setCurrentView("menu");
        setShowConfirmation(false);
        setConfirmationData(null);
      }
    },
    [createWorkout, onSuccess, onError, t],
  );

  const handleSubmit = useCallback(
    async (workout: WorkoutFormData) => {
      const anthropo = profile
        ? {
            heightCm: profile.heightCm,
            weightKg: profile.weightKg,
            gender: profile.gender,
          }
        : undefined;

      const derived = computeDerivedWorkoutMetrics(workout, anthropo);

      const hasComputedCalories =
        derived.caloriesBurned && derived.caloriesBurned > 0;
      const hasComputedSteps = derived.steps && derived.steps > 0;
      const hasComputedDistance = derived.distanceKm && derived.distanceKm > 0;
      const hasOriginalCalories =
        workout.caloriesBurned && workout.caloriesBurned > 0;
      const hasOriginalSteps = workout.steps && workout.steps > 0;
      const hasOriginalDistance = workout.distanceKm && workout.distanceKm > 0;

      const shouldShowConfirmation =
        (hasComputedCalories && !hasOriginalCalories) ||
        (hasComputedSteps && !hasOriginalSteps) ||
        (hasComputedDistance && !hasOriginalDistance);

      if (shouldShowConfirmation) {
        setConfirmationData({ originalData: workout, computedData: derived });
        setShowConfirmation(true);
        return;
      }

      await submitWorkout(workout, derived, true);
    },
    [profile, submitWorkout],
  );

  const handleConfirmSubmit = useCallback(
    async (useComputed: boolean) => {
      if (!confirmationData) return;
      await submitWorkout(
        confirmationData.originalData,
        confirmationData.computedData,
        useComputed,
      );
    },
    [confirmationData, submitWorkout],
  );

  const handleCancelConfirmation = useCallback(() => {
    setShowConfirmation(false);
    setConfirmationData(null);
  }, []);

  const handleImageSelection = useCallback(
    async (_files: unknown[]) => {
      console.error("Photo workout extract is disabled in the standalone app");
      onError?.(
        t(
          "gymbro.errors.processImages",
          "Photo import is not available in this app",
        ),
      );
    },
    [onError, t],
  );

  return {
    isSubmitting,
    handleSubmit,
    handleImageSelection,
    currentView,
    setCurrentView,
    showConfirmation,
    confirmationData,
    handleConfirmSubmit,
    handleCancelConfirmation,
  };
};
