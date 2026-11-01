import Plus from "lucide-react-native/dist/esm/icons/plus";
import Target from "lucide-react-native/dist/esm/icons/target";
import React, { useRef, useState } from "react";
import { TouchableOpacity, View, Text, FlatList } from "react-native";
import type BottomSheet from "@gorhom/bottom-sheet";
import { useThemeColors } from "../../contexts/ThemeContext";
import type {
  FitnessChallenge,
  FitnessStats,
} from "@/lib/types/fitness";
import { ChallengeBottomSheet } from "./ChallengeBottomSheet";
import { useTranslation } from "react-i18next";
import { ChallengeCard } from "./ChallengeCard";

interface ChallengeListProps {
  challenges: FitnessChallenge[];
  weeklyStats?: FitnessStats;
  todayStats?: FitnessStats;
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
  onDeleteChallenge: (challengeId: string) => void;
}

export const ChallengeList: React.FC<ChallengeListProps> = ({
  challenges,
  weeklyStats: _weeklyStats,
  todayStats: _todayStats,
  onCreateChallenge,
  onUpdateChallenge,
  onDeleteChallenge,
}) => {
  const colors = useThemeColors();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [editingChallenge, setEditingChallenge] = useState<
    FitnessChallenge | undefined
  >();
  const { t } = useTranslation();

  const handleCreateChallenge = (data: {
    period: FitnessChallenge["period"];
    type: FitnessChallenge["type"];
    targetNumber: number;
    active: boolean;
  }) => {
    onCreateChallenge(data);
  };

  const handleUpdateChallenge = (
    challengeId: string,
    data: {
      period: FitnessChallenge["period"];
      type: FitnessChallenge["type"];
      targetNumber: number;
      active: boolean;
    },
  ) => {
    onUpdateChallenge(challengeId, data);
  };

  const handleEditChallenge = (challenge: FitnessChallenge) => {
    setEditingChallenge(challenge);
    bottomSheetRef.current?.snapToIndex(0);
  };

  const handleDeleteChallenge = (challengeId: string) => {
    onDeleteChallenge(challengeId);
  };

  const handleAddChallenge = () => {
    setEditingChallenge(undefined);
    bottomSheetRef.current?.snapToIndex(0);
  };

  const renderChallenge = ({ item }: { item: FitnessChallenge }) => (
    <ChallengeCard
      challenge={item}
      onEdit={handleEditChallenge}
      onDelete={handleDeleteChallenge}
    />
  );

  const renderEmptyState = () => (
    <View className="flex-1 items-center justify-center px-8 py-16">
      <View
        className="mb-6 rounded-3xl p-6"
        style={{ backgroundColor: colors.fitnessBuddy.muted + "20" }}
      >
        <Target size={48} color={colors.fitnessBuddy.mutedForeground} />
      </View>
      <Text
        className="mb-2 text-xl font-bold"
        style={{ color: colors.fitnessBuddy.foreground }}
      >
        {t("fitnessBuddy.challenge.empty.title", "No Challenges Yet")}
      </Text>
      <Text
        className="mb-6 text-center text-base"
        style={{ color: colors.fitnessBuddy.mutedForeground }}
      >
        {t(
          "fitnessBuddy.challenge.empty.description",
          "Create your first fitness challenge to start tracking your progress and staying motivated!",
        )}
      </Text>
      <TouchableOpacity
        className="rounded-2xl px-6 py-4"
        style={{ backgroundColor: colors.fitnessBuddy.primary }}
        onPress={handleAddChallenge}
        accessibilityRole="button"
        accessibilityLabel={t(
          "fitnessBuddy.challenge.empty.cta",
          "Create Challenge",
        )}
      >
        <View className="flex-row items-center gap-2">
          <Plus size={20} color={colors.fitnessBuddy.foreground} />
          <Text
            className="text-base font-medium"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.challenge.empty.cta", "Create Challenge")}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  return (
    <View className="flex-1">
      {challenges.length === 0 ? (
        renderEmptyState()
      ) : (
        <>
          {/* Header with Add Button */}
          <View className="mx-4 mb-4 flex-row items-center justify-between">
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {t("fitnessBuddy.challenge.listTitle", "My Challenges")}
            </Text>
            <TouchableOpacity
              className="rounded-2xl p-3"
              style={{ backgroundColor: colors.fitnessBuddy.primary }}
              onPress={handleAddChallenge}
              accessibilityRole="button"
              accessibilityLabel={t(
                "fitnessBuddy.challenge.actions.add",
                "Add Challenge",
              )}
            >
              <Plus size={24} color={colors.fitnessBuddy.foreground} />
            </TouchableOpacity>
          </View>

          {/* Challenges List */}
          <FlatList
            data={challenges}
            renderItem={renderChallenge}
            keyExtractor={(item) => item._id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        </>
      )}

      {/* Bottom Sheet */}
      <ChallengeBottomSheet
        bottomSheetRef={bottomSheetRef}
        editingChallenge={editingChallenge}
        onCreateChallenge={handleCreateChallenge}
        onUpdateChallenge={handleUpdateChallenge}
      />
    </View>
  );
};
