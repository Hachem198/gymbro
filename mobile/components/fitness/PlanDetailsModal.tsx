import React, { useRef, useState, useEffect } from "react";
import { Modal, View, Text, TouchableOpacity, Alert } from "react-native";
import X from "lucide-react-native/dist/esm/icons/x";
import Trash2 from "lucide-react-native/dist/esm/icons/trash-2";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import type { FitnessBuddyPlan } from "@/lib/types/fitness";
import { PlanOverviewTab } from "./PlanOverviewTab";
import { PlanExercisesTab } from "./PlanExercisesTab";
import { PlanNutritionTab } from "./PlanNutritionTab";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFitnessStore } from "../../lib/fitness-store";
import { showSuccessToast } from "@/lib/toast";

interface PlanDetailsModalProps {
  visible: boolean;
  plan: FitnessBuddyPlan | null;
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
  const [activeTab, setActiveTab] = useState<
    "overview" | "exercises" | "nutrition"
  >("overview");
  const [isDeleting, setIsDeleting] = useState(false);
  const deletePlan = useFitnessStore((state) => state.deletePlan);


  if (!plan) return null;

  const handleDeletePlan = () => {
    if (isDeleting) return;

    Alert.alert(
      t("fitnessBuddy.plans.delete.title", "Delete plan"),
      t(
        "fitnessBuddy.plans.delete.message",
        "Are you sure you want to delete this plan?",
      ),
      [
        {
          text: t("fitnessBuddy.common.cancel", "Cancel"),
          style: "cancel",
        },
        {
          text: t("fitnessBuddy.common.delete", "Delete"),
          style: "destructive",
          onPress: () => {
            void (async () => {
              try {
                setIsDeleting(true);
                await deletePlan(plan._id);

                showSuccessToast(
                  t(
                    "fitnessBuddy.plans.delete.success",
                    "Plan deleted successfully",
                  ),
                );

                onClose();
              } catch (error) {
                console.error("Failed to delete plan:", error);
                Alert.alert(
                  t("fitnessBuddy.common.errorTitle", "Error"),
                  t(
                    "fitnessBuddy.errors.deletePlan",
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
      <SafeAreaView
        className="flex-1"
        style={{ backgroundColor: colors.fitnessBuddy.background }}
        edges={["top", "bottom"]}
      >
        {/* Header */}
        <View
          className="flex-row items-center justify-between px-6 pb-4"
          style={{
            backgroundColor: colors.fitnessBuddy.background,
            paddingTop: 12,
          }}
        >
          <View className="flex-1">
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {plan.name}
            </Text>
            <Text
              className="text-base"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {t(`fitnessBuddy.plans.goals.${plan.goal}`)} •{" "}
              {t(`fitnessBuddy.plans.levels.${plan.level}`)}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            className="h-10 w-10 items-center justify-center rounded-full"
            style={{ backgroundColor: colors.fitnessBuddy.muted }}
            activeOpacity={0.8}
            accessible
            accessibilityRole="button"
            accessibilityLabel={t("common.close")}
          >
            <X size={24} color={colors.fitnessBuddy.foreground} />
          </TouchableOpacity>
        </View>

        {/* Tab Navigation */}
        <View className="mx-6 mb-4 flex-row gap-2">
          <TouchableOpacity
            className="flex-1 items-center rounded-2xl py-3"
            style={{
              backgroundColor:
                activeTab === "overview"
                  ? colors.fitnessBuddy.primary
                  : colors.fitnessBuddy.muted,
            }}
            onPress={() => setActiveTab("overview")}
            activeOpacity={0.8}
          >
            <Text
              className="text-sm font-semibold"
              style={{
                color:
                  activeTab === "overview"
                    ? colors.fitnessBuddy.foreground
                    : colors.fitnessBuddy.mutedForeground,
              }}
            >
              {t("fitnessBuddy.exerciseDetails.overviewTab")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 items-center rounded-2xl py-3"
            style={{
              backgroundColor:
                activeTab === "exercises"
                  ? colors.fitnessBuddy.primary
                  : colors.fitnessBuddy.muted,
            }}
            onPress={() => setActiveTab("exercises")}
            activeOpacity={0.8}
          >
            <Text
              className="text-sm font-semibold"
              style={{
                color:
                  activeTab === "exercises"
                    ? colors.fitnessBuddy.foreground
                    : colors.fitnessBuddy.mutedForeground,
              }}
            >
              {t("fitnessBuddy.exerciseDetails.exercisesTab")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 items-center rounded-2xl py-3"
            style={{
              backgroundColor:
                activeTab === "nutrition"
                  ? colors.fitnessBuddy.primary
                  : colors.fitnessBuddy.muted,
            }}
            onPress={() => setActiveTab("nutrition")}
            activeOpacity={0.8}
          >
            <Text
              className="text-sm font-semibold"
              style={{
                color:
                  activeTab === "nutrition"
                    ? colors.fitnessBuddy.foreground
                    : colors.fitnessBuddy.mutedForeground,
              }}
            >
              {t("fitnessBuddy.nutrition.tab")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        <View className="flex-1">
          {activeTab === "overview" ? (
            <PlanOverviewTab plan={plan} />
          ) : activeTab === "exercises" ? (
            <PlanExercisesTab
              plan={plan}
              onExerciseCompleted={onExerciseCompleted}
            />
          ) : (
            <PlanNutritionTab plan={plan} />
          )}
        </View>

        {/* Bottom sticky action */}
        <View
          className="px-6 pb-4 pt-2"
          style={{
            backgroundColor: colors.fitnessBuddy.background,
            borderTopWidth: 1,
            borderTopColor: colors.fitnessBuddy.border,
          }}
        >
          <TouchableOpacity
            className="flex-row items-center justify-center rounded-2xl py-4"
            style={{
              backgroundColor: colors.fitnessBuddy.destructive,
              opacity: isDeleting ? 0.7 : 1,
            }}
            onPress={handleDeletePlan}
            disabled={isDeleting}
            activeOpacity={0.85}
            accessible
            accessibilityRole="button"
            accessibilityLabel={t("fitnessBuddy.common.delete", "Delete")}
          >
            <Trash2
              size={18}
              color={colors.fitnessBuddy.destructiveForeground}
              style={{ marginRight: 10 }}
            />
            <Text
              className="text-base font-semibold"
              style={{ color: colors.fitnessBuddy.destructiveForeground }}
            >
              {t("fitnessBuddy.common.delete", "Delete")}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};
