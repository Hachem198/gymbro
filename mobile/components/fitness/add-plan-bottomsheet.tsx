import { Icon, type LucideIconName } from "../ui/Icon";
import type BottomSheet from "@gorhom/bottom-sheet";
import { useThemeColors } from "@/contexts/ThemeContext";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import ExpandableBottomSheet from "../shared/ExpandableBottomSheet";
import { PlanForm } from "./PlanForm";
import { PlanReview } from "./PlanReview";
import type { PlanFormData } from "@/hooks/useAddPlanForm";
import {
  PLAN_GENERATION_LOADING_MS,
  useAddPlanForm,
} from "@/hooks/useAddPlanForm";
import type { PlanGeneratorAgentResult } from "@/lib/types/fitness";
import { useGymbroContext } from "../../contexts/fitness-context";

interface AddPlanBottomSheetProps {
  bottomSheetRef: React.RefObject<BottomSheet | null> | null;
  onSubmit?: (data: PlanFormData) => void;
  onCancel?: () => void;
}

const snapPoints = {
  form: ["100%"],
  loading: ["100%"],
  review: ["90%"],
};

interface VerticalStepItemProps {
  step: {
    key: string;
    title: string;
    icon: LucideIconName;
  };
  status: "completed" | "active" | "pending";
  colors: ReturnType<typeof useThemeColors>;
}

interface LoadingDotProps {
  index: number;
  color: string;
}

const LoadingDot: React.FC<LoadingDotProps> = ({ index, color }) => {
  const scaleAnim = useSharedValue(0.6);
  const opacityAnim = useSharedValue(0.6);

  useEffect(() => {
    scaleAnim.value = withRepeat(
      withSequence(
        withTiming(1, {
          duration: 600,
          easing: Easing.inOut(Easing.quad),
        }),
        withTiming(0.6, {
          duration: 600,
          easing: Easing.inOut(Easing.quad),
        }),
      ),
      -1,
      false,
    );
    opacityAnim.value = withRepeat(
      withSequence(
        withTiming(1, {
          duration: 600,
          easing: Easing.inOut(Easing.quad),
        }),
        withTiming(0.6, {
          duration: 600,
          easing: Easing.inOut(Easing.quad),
        }),
      ),
      -1,
      false,
    );
  }, [index, scaleAnim, opacityAnim]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleAnim.value }],
    opacity: opacityAnim.value,
  }));

  return (
    <Animated.View
      style={[
        animatedStyle,
        {
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: color,
        },
      ]}
    />
  );
};

const VerticalStepItem: React.FC<VerticalStepItemProps> = ({
  step,
  status,
  colors,
}) => {
  const opacity = status === "pending" ? 0.3 : 1;

  return (
    <View style={{ opacity }} className="flex-row items-center gap-4 py-3">
      {/* Icon/Checkmark Container */}
      <View
        className="items-center justify-center rounded-full"
        style={{
          width: 48,
          height: 48,
          backgroundColor:
            status === "completed"
              ? colors.gymbro.primary
              : status === "active"
                ? colors.gymbro.primary + "20"
                : colors.gymbro.muted + "20",
        }}
      >
        {status === "completed" ? (
          <Icon name="checkmark"
            size={24}
            color={colors.gymbro.foreground}
          />
        ) : (
          <Icon name={step.icon}
            size={24}
            color={
              status === "active"
                ? colors.gymbro.primary
                : colors.gymbro.mutedForeground
            }
          />
        )}
      </View>

      {/* Step Text */}
      <View className="flex-1">
        <Text
          className="text-base font-semibold"
          style={{
            color:
              status === "pending"
                ? colors.gymbro.mutedForeground
                : colors.gymbro.foreground,
          }}
        >
          {step.title}
        </Text>
        {status === "active" && (
          <View className="mt-2 flex-row items-center gap-1.5">
            <LoadingDot index={0} color={colors.gymbro.primary} />
            <LoadingDot index={1} color={colors.gymbro.primary} />
            <LoadingDot index={2} color={colors.gymbro.primary} />
          </View>
        )}
      </View>
    </View>
  );
};

interface PlanGenerationLoadingViewProps {
  colors: ReturnType<typeof useThemeColors>;
  t: ReturnType<typeof useTranslation>["t"];
}

const PlanGenerationLoadingView: React.FC<PlanGenerationLoadingViewProps> = ({
  colors,
  t,
}) => {
  const steps = [
    {
      key: "loadingProfile",
      title: t(
        "gymbro.addPlan.stepLoadingProfile",
        "Loading your profile",
      ),
      icon: "person-outline" as LucideIconName,
    },
    {
      key: "analyzing",
      title: t("gymbro.addPlan.stepAnalyzing", "Analyzing requirements"),
      icon: "analytics-outline" as LucideIconName,
    },
    {
      key: "generatingWorkouts",
      title: t(
        "gymbro.addPlan.stepGeneratingWorkouts",
        "Generating workouts",
      ),
      icon: "fitness-outline" as LucideIconName,
    },
    // MVP: nutrition hidden
    // {
    //   key: "creatingNutrition",
    //   title: t(
    //     "gymbro.addPlan.stepCreatingNutrition",
    //     "Creating nutrition plan",
    //   ),
    //   icon: "restaurant-outline" as LucideIconName,
    // },
    {
      key: "constructing",
      title: t(
        "gymbro.addPlan.stepConstructing",
        "Constructing ideal plan for you",
      ),
      icon: "construct-outline" as LucideIconName,
    },
  ];

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const stepMs = Math.round(PLAN_GENERATION_LOADING_MS / steps.length);
  const stepKey = steps[currentStepIndex]?.key;

  useEffect(() => {
    if (!stepKey) return;
    console.log("Plan generation step", stepKey, currentStepIndex + 1);
  }, [currentStepIndex, stepKey]);

  useEffect(() => {
    // Walk every step across the loading window, then hold the last one.
    if (currentStepIndex < steps.length - 1) {
      const stepTimer = setTimeout(() => {
        setCurrentStepIndex((prev) => prev + 1);
      }, stepMs);

      return () => {
        clearTimeout(stepTimer);
      };
    }
  }, [currentStepIndex, stepMs, steps.length]);

  const getStepStatus = (index: number): "completed" | "active" | "pending" => {
    if (index < currentStepIndex) return "completed";
    if (index === currentStepIndex) return "active";
    return "pending";
  };

  return (
    <View className="flex-1 px-6 py-8">
      <View className="flex-1 justify-center">
        {steps.map((step, index) => (
          <VerticalStepItem
            key={step.key}
            step={step}
            status={getStepStatus(index)}
            colors={colors}
          />
        ))}
      </View>
    </View>
  );
};

export const AddPlanBottomSheet: React.FC<AddPlanBottomSheetProps> = ({
  bottomSheetRef,
  onSubmit,
  onCancel,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { setIsGeneratingPlan } = useGymbroContext();

  const {
    currentView,
    isSubmitting,
    formData,
    generatedPlan,
    canSubmit,
    handleFormDataChange,
    handleSubmit,
    handleFormCancel: handleFormCancelFromHook,
    handleClose,
    handleConfirmPlan: handleConfirmPlanFromHook,
    setCurrentView,
  } = useAddPlanForm({ onSubmit, onCancel });

  useEffect(() => {
    setIsGeneratingPlan(isSubmitting);
  }, [isSubmitting, setIsGeneratingPlan]);

  const currentSnapPoints = (() => {
    switch (currentView) {
      case "loading":
        return snapPoints.loading;
      case "review":
        return snapPoints.review;
      default:
        return snapPoints.form;
    }
  })();

  const handleFormCancel = useCallback(() => {
    handleFormCancelFromHook();
    bottomSheetRef?.current?.close();
  }, [handleFormCancelFromHook, bottomSheetRef]);

  const handleConfirmPlan = useCallback(() => {
    console.log("Confirmed plan", generatedPlan?.planId);
    handleConfirmPlanFromHook();
    bottomSheetRef?.current?.close();
  }, [generatedPlan, handleConfirmPlanFromHook, bottomSheetRef]);

  const handleRegenerate = useCallback(() => {
    console.log("Regenerating plan", generatedPlan?.planId);
    void handleSubmit();
  }, [generatedPlan, handleSubmit]);

  const renderFormView = () => (
    <View className="flex-1">
      <View
        className="border-b px-6 pb-2 pt-4"
        style={{ borderBottomColor: colors.gymbro.border }}
      >
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={handleFormCancel}
            className="flex-row items-center"
            activeOpacity={0.7}
            accessible
            accessibilityRole="button"
            accessibilityLabel={t("common.cancel", "Cancel")}
          >
            <Icon name="close"
              size={24}
              color={colors.gymbro.mutedForeground}
            />
          </TouchableOpacity>
          <Text
            className="text-lg font-bold"
            style={{ color: colors.gymbro.foreground }}
          >
            {t("gymbro.addPlan.title", "Create Workout Plan")}
          </Text>
          <TouchableOpacity
            onPress={handleSubmit}
            className="rounded-full px-4 py-2"
            style={{ backgroundColor: colors.gymbro.primary }}
            disabled={!canSubmit}
            activeOpacity={0.8}
          >
            <Text
              className="text-sm font-semibold"
              style={{ color: colors.gymbro.foreground }}
            >
              {t("common.generate", "Generate")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <PlanForm data={formData} onDataChange={handleFormDataChange} />
    </View>
  );

  const renderLoadingView = () => (
    <PlanGenerationLoadingView colors={colors} t={t} />
  );

  const renderReviewView = () => {
    if (!generatedPlan) {
      return (
        <View className="flex-1 items-center justify-center px-6">
          <Text
            className="text-center text-lg"
            style={{ color: colors.gymbro.mutedForeground }}
          >
            {t("gymbro.addPlan.noPlan", "No plan generated")}
          </Text>
        </View>
      );
    }

    return (
      <View className="flex-1">
        <View
          className="mb-4 border-b px-6 pb-4 pt-4"
          style={{ borderBottomColor: colors.gymbro.border }}
        >
          <View className="flex-row items-center justify-between">
            <TouchableOpacity
              onPress={() => setCurrentView("form")}
              className="flex-row items-center"
              activeOpacity={0.7}
              accessible
              accessibilityRole="button"
              accessibilityLabel={t("common.back", "Back")}
            >
              <Icon name="chevron-back"
                size={24}
                color={colors.gymbro.foreground}
              />
              <Text
                className="ml-1 text-base font-medium"
                style={{ color: colors.gymbro.foreground }}
              >
                {t("common.back", "Back")}
              </Text>
            </TouchableOpacity>
            <Text
              className="text-lg font-bold"
              style={{ color: colors.gymbro.foreground }}
            >
              {t("gymbro.addPlan.reviewTitle", "Review Generated Plan")}
            </Text>
            <TouchableOpacity
              onPress={handleConfirmPlan}
              className="rounded-full px-4 py-2"
              style={{ backgroundColor: colors.gymbro.primary }}
              activeOpacity={0.8}
            >
              <Text
                className="text-sm font-semibold"
                style={{ color: colors.gymbro.foreground }}
              >
                {t("common.confirm", "Confirm")}
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            onPress={handleRegenerate}
            disabled={!canSubmit}
            className="mt-4 flex-row items-center justify-center gap-2 rounded-full border py-3"
            style={{
              borderColor: colors.gymbro.border,
              opacity: canSubmit ? 1 : 0.5,
            }}
            activeOpacity={0.8}
            accessible
            accessibilityRole="button"
            accessibilityLabel={t("common.regenerate", "Regenerate")}
          >
            <Icon name="refresh-cw" size={16} color={colors.gymbro.foreground} />
            <Text
              className="text-sm font-semibold"
              style={{ color: colors.gymbro.foreground }}
            >
              {t("common.regenerate", "Regenerate")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* TypeScript: generatedPlan is guaranteed to be non-null here due to early return above */}
        <PlanReview
          plan={generatedPlan as PlanGeneratorAgentResult & { planId: string }}
        />
      </View>
    );
  };

  return (
    <ExpandableBottomSheet
      bottomSheetRef={bottomSheetRef}
      snapPoints={currentSnapPoints}
      autoExpand={currentView === "form" || currentView === "loading"}
      onClose={handleClose}
      useScrollView
    >
      {currentView === "form" ? renderFormView() : null}
      {currentView === "loading" ? renderLoadingView() : null}
      {currentView === "review" ? renderReviewView() : null}
    </ExpandableBottomSheet>
  );
};

export default AddPlanBottomSheet;
