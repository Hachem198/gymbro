import { useThemeColors } from "@/contexts/ThemeContext";
import type { Goal, Level } from "@/lib/config/fitness";
import type { GymbroPlan } from "@/lib/types/fitness";
import RefreshCw from "lucide-react-native/dist/esm/icons/refresh-cw";
import X from "lucide-react-native/dist/esm/icons/x";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  initialWindowMetrics,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useGymbroContext } from "../../contexts/fitness-context";
import { useFitnessStore } from "../../lib/fitness-store";
import { localDateKey, remainingWeeks } from "../../lib/planRegeneration";
import { showErrorToast, showSuccessToast } from "../../lib/toast";
import { ChoiceChips } from "../profile/ChoiceChips";
import { useProfileOptions } from "../profile/useProfileOptions";

type DurationMode = "remaining" | "full";

function SummaryRow({ label, value }: { label: string; value: string }) {
  const colors = useThemeColors();
  return (
    <View className="flex-row items-center justify-between py-2">
      <Text
        className="text-sm"
        style={{ color: colors.gymbro.mutedForeground }}
      >
        {label}
      </Text>
      <Text
        className="ml-4 flex-1 text-right text-sm font-semibold"
        style={{ color: colors.gymbro.foreground }}
        numberOfLines={2}
      >
        {value}
      </Text>
    </View>
  );
}

export function RegeneratePlanSheet({
  visible,
  plan,
  onClose,
  onRegenerated,
}: {
  visible: boolean;
  plan: GymbroPlan;
  onClose: () => void;
  onRegenerated?: (plan: GymbroPlan) => void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const topInset = insets.top || initialWindowMetrics?.insets.top || 0;
  const bottomInset = insets.bottom || initialWindowMetrics?.insets.bottom || 0;
  const { goals, levels } = useProfileOptions();
  const profile = useFitnessStore((state) => state.profile);
  const regeneratePlan = useFitnessStore((state) => state.regeneratePlan);
  const { isGeneratingPlan, setIsGeneratingPlan } = useGymbroContext();

  const weeksLeft = remainingWeeks(plan);
  const fullWeeks = plan.planDurationInWeeks;
  const [mode, setMode] = useState<DurationMode>("remaining");
  const [goal, setGoal] = useState<Goal>(
    (profile?.overallGoal ?? plan.goal) as Goal,
  );
  const [level, setLevel] = useState<Level>(
    (profile?.level ?? plan.level) as Level,
  );

  useEffect(() => {
    if (!visible) return;
    setMode("remaining");
    setGoal((profile?.overallGoal ?? plan.goal) as Goal);
    setLevel((profile?.level ?? plan.level) as Level);
    console.log("Regenerate sheet opened", {
      planId: plan._id,
      weeksLeft,
      fullWeeks,
    });
  }, [visible, plan, profile, weeksLeft, fullWeeks]);

  const durationInWeeks = mode === "remaining" ? weeksLeft : fullWeeks;

  async function confirm() {
    if (isGeneratingPlan) return;
    setIsGeneratingPlan(true);
    try {
      const created = await regeneratePlan(plan._id, {
        durationInWeeks,
        goal,
        level,
        startDate: localDateKey(),
      });
      showSuccessToast(
        t("gymbro.plans.regenerate.success", "Your plan has been regenerated"),
      );
      onRegenerated?.(created);
      onClose();
    } catch (error) {
      console.error("Plan regeneration failed", plan._id, error);
      showErrorToast(
        error instanceof Error
          ? error.message
          : t("gymbro.plans.regenerate.error", "Failed to regenerate plan"),
      );
    } finally {
      setIsGeneratingPlan(false);
    }
  }

  const durationOptions: { value: DurationMode; label: string }[] = [
    {
      value: "remaining",
      label: t("gymbro.plans.regenerate.weeksLeft", "Weeks left ({count})", {
        count: weeksLeft,
      }),
    },
    {
      value: "full",
      label: t("gymbro.plans.regenerate.fullLength", "Full length ({count})", {
        count: fullWeeks,
      }),
    },
  ];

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
        style={{
          flex: 1,
          backgroundColor: colors.gymbro.background,
          paddingTop: topInset,
          paddingBottom: bottomInset,
        }}
      >
        <View className="flex-row items-center justify-between px-6 pb-4 pt-3">
          <View className="mr-3 flex-1">
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.gymbro.foreground }}
            >
              {t("gymbro.plans.regenerate.title", "Regenerate plan")}
            </Text>
            <Text
              className="text-sm"
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {t(
                "gymbro.plans.regenerate.subtitle",
                "Uses your current profile. Past workouts stay in your history.",
              )}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            className="h-10 w-10 items-center justify-center rounded-full"
            style={{ backgroundColor: colors.gymbro.muted }}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={t("common.close", "Close")}
          >
            <X size={22} color={colors.gymbro.foreground} />
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
          {weeksLeft !== fullWeeks && (
            <ChoiceChips
              label={t("gymbro.plans.regenerate.duration", "Duration (weeks)")}
              options={durationOptions}
              value={mode}
              onChange={setMode}
              disabled={isGeneratingPlan}
            />
          )}
          <ChoiceChips
            label={t("gymbro.profile.goal", "Goal")}
            options={goals}
            value={goal}
            onChange={setGoal}
            disabled={isGeneratingPlan}
          />
          <ChoiceChips
            label={t("gymbro.profile.level", "Level")}
            options={levels}
            value={level}
            onChange={setLevel}
            disabled={isGeneratingPlan}
          />

          <Text
            className="mb-2 text-base font-semibold"
            style={{ color: colors.gymbro.foreground }}
          >
            {t("gymbro.plans.regenerate.kept", "Kept from your plan")}
          </Text>
          <View
            className="mb-6 rounded-3xl px-4 py-2"
            style={{ backgroundColor: colors.gymbro.card }}
          >
            <SummaryRow
              label={t("gymbro.plans.regenerate.sessions", "Sessions per week")}
              value={String(plan.sessionsPerWeek)}
            />
            <SummaryRow
              label={t("gymbro.plans.regenerate.environments", "Environments")}
              value={
                (plan.environments ?? [])
                  .map((environment) => environment.replace(/_/g, " "))
                  .join(", ") || "-"
              }
            />
            <SummaryRow
              label={t("gymbro.plans.regenerate.startsOn", "Starts")}
              value={t("gymbro.plans.regenerate.today", "Today")}
            />
          </View>
        </ScrollView>

        <View
          className="px-6 pb-4 pt-2"
          style={{ borderTopWidth: 1, borderTopColor: colors.gymbro.border }}
        >
          <TouchableOpacity
            className="flex-row items-center justify-center rounded-2xl py-4"
            style={{
              backgroundColor: colors.gymbro.primary,
              opacity: isGeneratingPlan ? 0.7 : 1,
            }}
            onPress={confirm}
            disabled={isGeneratingPlan}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            {isGeneratingPlan ? (
              <ActivityIndicator
                size="small"
                color={colors.gymbro.primaryForeground}
                style={{ marginRight: 10 }}
              />
            ) : (
              <RefreshCw
                size={18}
                color={colors.gymbro.primaryForeground}
                style={{ marginRight: 10 }}
              />
            )}
            <Text
              className="text-base font-semibold"
              style={{ color: colors.gymbro.primaryForeground }}
            >
              {isGeneratingPlan
                ? t("gymbro.planGenerator.generating.title", "Generating…")
                : t("gymbro.plans.regenerate.confirm", "Regenerate {count} weeks", {
                    count: durationInWeeks,
                  })}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
