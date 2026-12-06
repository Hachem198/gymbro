import type BottomSheet from "@gorhom/bottom-sheet";
import type { CustomGoalItem } from "@gymbro/models";
import Plus from "lucide-react-native/dist/esm/icons/plus";
import Target from "lucide-react-native/dist/esm/icons/target";
import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FlatList,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useThemeColors } from "../../contexts/ThemeContext";
import { ObjectiveBottomSheet } from "./ObjectiveBottomSheet";
import { ObjectiveCard } from "./ObjectiveCard";
import type { ObjectiveDraft } from "./ObjectiveForm";

interface ObjectiveListProps {
  objectives: CustomGoalItem[];
  refreshing: boolean;
  onRefresh: () => void;
  onSubmit: (objectiveId: string | undefined, draft: ObjectiveDraft) => Promise<void>;
  onDelete: (objectiveId: string) => void;
  onProgress: (objectiveId: string, currentValue: number) => void;
}

export const ObjectiveList: React.FC<ObjectiveListProps> = ({
  objectives,
  refreshing,
  onRefresh,
  onSubmit,
  onDelete,
  onProgress,
}) => {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [editing, setEditing] = useState<CustomGoalItem | undefined>();

  const openCreate = () => {
    setEditing(undefined);
    bottomSheetRef.current?.snapToIndex(0);
  };

  const openEdit = (objective: CustomGoalItem) => {
    setEditing(objective);
    bottomSheetRef.current?.snapToIndex(0);
  };

  const empty = (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.gymbro.primary}
        />
      }
    >
      <View className="flex-1 items-center justify-center px-8 py-16">
        <View
          className="mb-6 rounded-3xl p-6"
          style={{ backgroundColor: colors.gymbro.muted + "20" }}
        >
          <Target size={48} color={colors.gymbro.mutedForeground} />
        </View>
        <Text
          className="mb-2 text-xl font-bold"
          style={{ color: colors.gymbro.foreground }}
        >
          {t("gymbro.objectives.empty.title", "No objectives yet")}
        </Text>
        <Text
          className="mb-6 text-center text-base"
          style={{ color: colors.gymbro.mutedForeground }}
        >
          {t(
            "gymbro.objectives.empty.description",
            "Set a target. Steps, calories and workouts update on their own.",
          )}
        </Text>
        <TouchableOpacity
          className="rounded-2xl px-6 py-4"
          style={{ backgroundColor: colors.gymbro.primary }}
          onPress={openCreate}
          accessibilityRole="button"
        >
          <View className="flex-row items-center gap-2">
            <Plus size={20} color={colors.gymbro.primaryForeground} />
            <Text
              className="text-base font-medium"
              style={{ color: colors.gymbro.primaryForeground }}
            >
              {t("gymbro.objectives.empty.cta", "Create objective")}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  return (
    <View className="flex-1">
      {objectives.length === 0 ? (
        empty
      ) : (
        <>
          <View className="mx-4 mb-4 flex-row items-center justify-between">
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.gymbro.foreground }}
            >
              {t("gymbro.objectives.listTitle", "My objectives")}
            </Text>
            <TouchableOpacity
              className="rounded-2xl p-3"
              style={{ backgroundColor: colors.gymbro.primary }}
              onPress={openCreate}
              accessibilityRole="button"
              accessibilityLabel={t("gymbro.objectives.actions.add", "Add objective")}
            >
              <Plus size={24} color={colors.gymbro.primaryForeground} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={objectives}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ObjectiveCard
                objective={item}
                onEdit={openEdit}
                onDelete={onDelete}
                onProgress={onProgress}
              />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.gymbro.primary}
              />
            }
          />
        </>
      )}
      <ObjectiveBottomSheet
        bottomSheetRef={bottomSheetRef}
        editingObjective={editing}
        onSubmit={onSubmit}
      />
    </View>
  );
};
