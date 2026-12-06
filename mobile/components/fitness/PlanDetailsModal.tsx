import React, { useState, useEffect } from "react";
import { Modal, View, Text, TouchableOpacity, Alert } from "react-native";
import X from "lucide-react-native/dist/esm/icons/x";
import Trash2 from "lucide-react-native/dist/esm/icons/trash-2";
import RefreshCw from "lucide-react-native/dist/esm/icons/refresh-cw";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import type { GymbroPlan } from "@/lib/types/fitness";
import { PlanOverviewTab } from "./PlanOverviewTab";
import { PlanExercisesTab } from "./PlanExercisesTab";
import { RegeneratePlanSheet } from "./RegeneratePlanSheet";
import { isPlanActive } from "../../lib/planRegeneration";
import { useGymbroContext } from "../../contexts/fitness-context";
// MVP: nutrition hidden
// import { PlanNutritionTab } from "./PlanNutritionTab";
import {
  initialWindowMetrics,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useFitnessStore } from "../../lib/fitness-store";
import { showSuccessToast } from "@/lib/toast";

interface PlanDetailsModalProps {
  visible: boolean;
  plan: GymbroPlan | null;
  onClose: () => void;
  onExerciseCompleted?: () => void;
}

export const PlanDetailsModal: React.FC<PlanDetailsModalProps> = ({
  visible,
  plan,
  onClose,
  onExerciseCompleted,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const topInset = insets.top || initialWindowMetrics?.insets.top || 0;
  const bottomInset = insets.bottom || initialWindowMetrics?.insets.bottom || 0;
  const [activeTab, setActiveTab] = useState<"overview" | "exercises">(
    "overview",
  );
  // MVP: nutrition tab hidden ("nutrition")
  const [isDeleting, setIsDeleting] = useState(false);
  const deletePlan = useFitnessStore((state) => state.deletePlan);
  const [isRegenerateOpen, setIsRegenerateOpen] = useState(false);
  const { isGeneratingPlan } = useGymbroContext();


  useEffect(() => {
    if (!visible || !plan) return;
    console.log("Plan details sheet opened", {
      planId: plan._id,
      topInset,
      bottomInset,
    });
  }, [visible, plan, topInset, bottomInset]);

  if (!plan) return null;

  const handleDeletePlan = () => {
    if (isDeleting) return;

    Alert.alert(
      t("gymbro.plans.delete.title", "Delete plan"),
      t(
        "gymbro.plans.delete.message",
        "Are you sure you want to delete this plan?",
      ),
      [
        {
          text: t("gymbro.common.cancel", "Cancel"),
          style: "cancel",
        },
        {
          text: t("gymbro.common.delete", "Delete"),
          style: "destructive",
          onPress: () => {
            void (async () => {
              try {
                setIsDeleting(true);
                await deletePlan(plan._id);
                setIsDeleting(false);

                showSuccessToast(
                  t(
                    "gymbro.plans.delete.success",
                    "Plan deleted successfully",
                  ),
                );

                onClose();
              } catch (error) {
                console.error("Failed to delete plan:", error);
                Alert.alert(
                  t("gymbro.common.errorTitle", "Error"),
                  t(
                    "gymbro.errors.deletePlan",
                    "Failed to delete plan. Please try again.",
                  ),
                );
                setIsDeleting(false);
              }
            })();
          },
        },
      ],
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="overFullScreen"
      statusBarTranslucent
      transparent
      onRequestClose={onClose}
    >
      <View
        className="flex-1"
        style={{
          flex: 1,
          backgroundColor: colors.gymbro.background,
          paddingTop: topInset,
          paddingBottom: bottomInset,
        }}
      >
        {/* Header */}
        <View
          className="flex-row items-center justify-between px-6 pb-4"
          style={{
            backgroundColor: colors.gymbro.background,
            paddingTop: 12,
          }}
        >
          <View className="flex-1">
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.gymbro.foreground }}
            >
              {plan.name}
            </Text>
            <Text
              className="text-base"
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {t(`gymbro.plans.goals.${plan.goal}`)} •{" "}
              {t(`gymbro.plans.levels.${plan.level}`)}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            className="h-10 w-10 items-center justify-center rounded-full"
            style={{ backgroundColor: colors.gymbro.muted }}
            activeOpacity={0.8}
            accessible
            accessibilityRole="button"
            accessibilityLabel={t("common.close")}
          >
            <X size={24} color={colors.gymbro.foreground} />
          </TouchableOpacity>
        </View>

        {/* Tab Navigation */}
        <View className="mx-6 mb-4 flex-row gap-2">
          <TouchableOpacity
            className="flex-1 items-center rounded-2xl py-3"
            style={{
              backgroundColor:
                activeTab === "overview"
                  ? colors.gymbro.primary
                  : colors.gymbro.muted,
            }}
            onPress={() => setActiveTab("overview")}
            activeOpacity={0.8}
          >
            <Text
              className="text-sm font-semibold"
              style={{
                color:
                  activeTab === "overview"
                    ? colors.gymbro.foreground
                    : colors.gymbro.mutedForeground,
              }}
            >
              {t("gymbro.exerciseDetails.overviewTab")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 items-center rounded-2xl py-3"
            style={{
              backgroundColor:
                activeTab === "exercises"
                  ? colors.gymbro.primary
                  : colors.gymbro.muted,
            }}
            onPress={() => setActiveTab("exercises")}
            activeOpacity={0.8}
          >
            <Text
              className="text-sm font-semibold"
              style={{
                color:
                  activeTab === "exercises"
                    ? colors.gymbro.foreground
                    : colors.gymbro.mutedForeground,
              }}
            >
              {t("gymbro.exerciseDetails.exercisesTab")}
            </Text>
          </TouchableOpacity>
          {/* MVP: nutrition hidden
          <TouchableOpacity
            className="flex-1 items-center rounded-2xl py-3"
            style={{
              backgroundColor:
                activeTab === "nutrition"
                  ? colors.gymbro.primary
                  : colors.gymbro.muted,
            }}
            onPress={() => setActiveTab("nutrition")}
            activeOpacity={0.8}
          >
            <Text
              className="text-sm font-semibold"
              style={{
                color:
                  activeTab === "nutrition"
                    ? colors.gymbro.foreground
                    : colors.gymbro.mutedForeground,
              }}
            >
              {t("gymbro.nutrition.tab")}
            </Text>
          </TouchableOpacity>
          */}
        </View>

        {/* Tab Content */}
        <View className="flex-1">
          {activeTab === "overview" ? (
            <PlanOverviewTab plan={plan} />
          ) : (
            <PlanExercisesTab
              plan={plan}
              onExerciseCompleted={onExerciseCompleted}
            />
          )}
          {/* MVP: nutrition hidden
          <PlanNutritionTab plan={plan} />
          */}
        </View>

        {/* Bottom sticky action */}
        <View
          className="flex-row gap-3 px-6 pb-4 pt-2"
          style={{
            backgroundColor: colors.gymbro.background,
            borderTopWidth: 1,
            borderTopColor: colors.gymbro.border,
          }}
        >
          {isPlanActive(plan) && (
            <TouchableOpacity
              className="flex-1 flex-row items-center justify-center rounded-2xl py-4"
              style={{
                backgroundColor: colors.gymbro.primary,
                opacity: isGeneratingPlan ? 0.7 : 1,
              }}
              onPress={() => {
                console.log("Regenerate requested", plan._id);
                setIsRegenerateOpen(true);
              }}
              disabled={isGeneratingPlan || isDeleting}
              activeOpacity={0.85}
              accessible
              accessibilityRole="button"
              accessibilityLabel={t(
                "gymbro.plans.regenerate.action",
                "Regenerate",
              )}
            >
              <RefreshCw
                size={18}
                color={colors.gymbro.primaryForeground}
                style={{ marginRight: 10 }}
              />
              <Text
                className="text-base font-semibold"
                style={{ color: colors.gymbro.primaryForeground }}
              >
                {t("gymbro.plans.regenerate.action", "Regenerate")}
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            className="flex-1 flex-row items-center justify-center rounded-2xl py-4"
            style={{
              backgroundColor: colors.gymbro.destructive,
              opacity: isDeleting ? 0.7 : 1,
            }}
            onPress={handleDeletePlan}
            disabled={isDeleting || isGeneratingPlan}
            activeOpacity={0.85}
            accessible
            accessibilityRole="button"
            accessibilityLabel={t("gymbro.common.delete", "Delete")}
          >
            <Trash2
              size={18}
              color={colors.gymbro.destructiveForeground}
              style={{ marginRight: 10 }}
            />
            <Text
              className="text-base font-semibold"
              style={{ color: colors.gymbro.destructiveForeground }}
            >
              {t("gymbro.common.delete", "Delete")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {isRegenerateOpen && (
        <RegeneratePlanSheet
          visible
          plan={plan}
          onClose={() => setIsRegenerateOpen(false)}
          onRegenerated={() => {
            setIsRegenerateOpen(false);
            onClose();
          }}
        />
      )}
    </Modal>
  );
};
