import type { ObjectiveRecurrence } from "@gymbro/models";
import React, { useEffect } from "react";
import { Alert, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { ObjectiveList } from "../../components/fitness/ObjectiveList";
import type { ObjectiveDraft } from "../../components/fitness/ObjectiveForm";
import { useThemeColors } from "../../contexts/ThemeContext";
import type { ObjectiveInput } from "../../lib/objectives-store";
import { useObjectivesStore } from "../../lib/objectives-store";
import { showSuccessToast } from "../../lib/toast";

function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function spanDays(startDate: string, endDate: string | null): number | null {
  if (!endDate) return null;
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000);
}

function toInput(draft: ObjectiveDraft, editingId?: string): ObjectiveInput {
  const today = localDateKey();
  const editing = editingId
    ? useObjectivesStore.getState().objectives.find((item) => item.id === editingId)
    : undefined;
  const shared = {
    metric: draft.metric,
    targetValue: draft.targetValue,
    ...(draft.metric === "custom"
      ? {
          title: draft.title,
          unit: draft.unit === "" ? undefined : draft.unit,
        }
      : {}),
  };

  if (draft.mode === "recurring") {
    const recurrence: ObjectiveRecurrence = draft.recurrence;
    return {
      ...shared,
      recurrence,
      startDate:
        editing?.recurrence === recurrence ? editing.startDate : today,
    };
  }

  const sameWindow =
    editing &&
    !editing.recurrence &&
    spanDays(editing.startDate, editing.endDate) === draft.windowDays;
  if (sameWindow && editing.endDate) {
    return {
      ...shared,
      recurrence: null,
      startDate: editing.startDate,
      endDate: editing.endDate,
    };
  }
  return {
    ...shared,
    recurrence: null,
    startDate: today,
    endDate: localDateKey(addDays(new Date(), draft.windowDays)),
  };
}

export const ObjectivesTab: React.FC = React.memo(() => {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const objectives = useObjectivesStore((state) => state.objectives);
  const isLoading = useObjectivesStore((state) => state.isLoading);
  const load = useObjectivesStore((state) => state.load);
  const create = useObjectivesStore((state) => state.create);
  const update = useObjectivesStore((state) => state.update);
  const remove = useObjectivesStore((state) => state.remove);
  const setProgress = useObjectivesStore((state) => state.setProgress);

  useEffect(() => {
    console.log("Objectives tab opened");
    void load();
  }, [load]);

  const handleSubmit = async (objectiveId: string | undefined, draft: ObjectiveDraft) => {
    const input = toInput(draft, objectiveId);
    if (objectiveId) {
      await update(objectiveId, input);
      return;
    }
    await create(input);
  };

  const handleDelete = (objectiveId: string) => {
    Alert.alert(
      t("gymbro.objectives.delete.title", "Delete objective"),
      t(
        "gymbro.objectives.delete.message",
        "Are you sure you want to delete this objective?",
      ),
      [
        { text: t("gymbro.common.cancel", "Cancel"), style: "cancel" },
        {
          text: t("gymbro.common.delete", "Delete"),
          style: "destructive",
          onPress: () => {
            void (async () => {
              try {
                await remove(objectiveId);
                showSuccessToast(
                  t("gymbro.objectives.delete.success", "Objective deleted"),
                );
              } catch (error) {
                console.error("Objective delete dismissed", error);
              }
            })();
          },
        },
      ],
    );
  };

  if (isLoading && objectives.length === 0) {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: colors.gymbro.background }}
      >
        <Text style={{ color: colors.gymbro.foreground }}>
          {t("gymbro.objectives.loading", "Loading objectives...")}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.gymbro.background }}>
      <ObjectiveList
        objectives={objectives}
        refreshing={isLoading}
        onRefresh={() => {
          void load();
        }}
        onSubmit={handleSubmit}
        onDelete={handleDelete}
        onProgress={(id, currentValue) => {
          void setProgress(id, currentValue);
        }}
      />
    </View>
  );
});
