import type BottomSheet from "@gorhom/bottom-sheet";
import type { CustomGoalItem } from "@gymbro/models";
import React, { useCallback } from "react";
import { View } from "react-native";
import ExpandableBottomSheet from "../shared/ExpandableBottomSheet";
import { ObjectiveForm, type ObjectiveDraft } from "./ObjectiveForm";

interface ObjectiveBottomSheetProps {
  bottomSheetRef: React.RefObject<BottomSheet | null> | null;
  editingObjective?: CustomGoalItem;
  onSubmit: (objectiveId: string | undefined, draft: ObjectiveDraft) => Promise<void>;
}

export const ObjectiveBottomSheet: React.FC<ObjectiveBottomSheetProps> = ({
  bottomSheetRef,
  editingObjective,
  onSubmit,
}) => {
  const handleSubmit = useCallback(
    (draft: ObjectiveDraft) => {
      void (async () => {
        try {
          await onSubmit(editingObjective?.id, draft);
          bottomSheetRef?.current?.close();
        } catch (error) {
          console.error("Objective form was not saved", error);
        }
      })();
    },
    [bottomSheetRef, editingObjective, onSubmit],
  );

  const handleCancel = useCallback(() => {
    bottomSheetRef?.current?.close();
  }, [bottomSheetRef]);

  return (
    <ExpandableBottomSheet
      bottomSheetRef={bottomSheetRef}
      snapPoints={["90%"]}
      autoExpand
      onClose={() => undefined}
      useScrollView
    >
      <View className="flex-1 px-4">
        <ObjectiveForm
          objective={editingObjective}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </View>
    </ExpandableBottomSheet>
  );
};
