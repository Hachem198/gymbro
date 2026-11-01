import React, { useState } from "react";
import { TouchableOpacity } from "react-native";
import PersonStanding from "lucide-react-native/dist/esm/icons/person-standing";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useHighlightedBodyParts } from "../../../hooks/useBodyPartsMapping";
import { BodyDiagramModal } from "./BodyDiagramModal";
import type { FitnessPlanExercise } from "@/lib/types/fitness";

interface ExerciseBodyDiagramProps {
  exercise: FitnessPlanExercise;
}

export const ExerciseBodyDiagram: React.FC<ExerciseBodyDiagramProps> = ({
  exercise,
}) => {
  const colors = useThemeColors();
  const [visible, setVisible] = useState(false);
  const highlightedParts = useHighlightedBodyParts(exercise.bodyParts || []);

  if (highlightedParts.length === 0) return null;

  return (
    <>
      <TouchableOpacity
        onPress={() => setVisible(true)}
        className="h-10 w-10 items-center justify-center rounded-full"
        style={{ backgroundColor: colors.fitnessBuddy.primary + "20" }}
        activeOpacity={0.7}
      >
        <PersonStanding size={18} color={colors.fitnessBuddy.primary} />
      </TouchableOpacity>

      <BodyDiagramModal
        bodyParts={exercise.bodyParts || []}
        title="Body Parts"
        visible={visible}
        onClose={() => setVisible(false)}
      />
    </>
  );
};
