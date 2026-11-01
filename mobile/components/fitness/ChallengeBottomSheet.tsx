import React, { useCallback } from "react";
import { View } from "react-native";
import type BottomSheet from "@gorhom/bottom-sheet";
import ExpandableBottomSheet from "../shared/ExpandableBottomSheet";
import type { FitnessChallenge } from "@/lib/types/fitness";
import { ChallengeForm } from "./ChallengeForm";

interface ChallengeBottomSheetProps {
  bottomSheetRef: React.RefObject<BottomSheet | null> | null;
  editingChallenge?: FitnessChallenge;
  onCreateChallenge: (data: {
    period: FitnessChallenge["period"];
    type: FitnessChallenge["type"];
    targetNumber: number;
    active: boolean;
  }) => void;
  onUpdateChallenge: (
    challengeId: string,
    data: {
      period: FitnessChallenge["period"];
      type: FitnessChallenge["type"];
      targetNumber: number;
      active: boolean;
    },
  ) => void;
}

const snapPoints = {
  form: ["90%"],
};

export const ChallengeBottomSheet: React.FC<ChallengeBottomSheetProps> = ({
  bottomSheetRef,
  editingChallenge,
  onCreateChallenge,
  onUpdateChallenge,
}) => {
  const handleSubmit = useCallback(
    (data: {
      period: FitnessChallenge["period"];
      type: FitnessChallenge["type"];
      targetNumber: number;
      active: boolean;
    }) => {
      if (editingChallenge) {
        onUpdateChallenge(editingChallenge._id, data);
      } else {
        onCreateChallenge(data);
      }
      bottomSheetRef?.current?.close();
    },
    [editingChallenge, onCreateChallenge, onUpdateChallenge, bottomSheetRef],
  );

  const handleCancel = useCallback(() => {
    bottomSheetRef?.current?.close();
  }, [bottomSheetRef]);

  const handleClose = useCallback(() => {
    // Reset any state if needed
  }, []);

  return (
    <ExpandableBottomSheet
      bottomSheetRef={bottomSheetRef}
      snapPoints={snapPoints.form}
      autoExpand
      onClose={handleClose}
      useScrollView
    >
      <View className="flex-1 px-4">
        <ChallengeForm
          challenge={editingChallenge}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </View>
    </ExpandableBottomSheet>
  );
};
