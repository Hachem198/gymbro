import { Gender, Goal, Level } from "@/lib/config/fitness";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { ChoiceOption } from "./ChoiceChips";

export function useProfileOptions() {
  const { t } = useTranslation();
  return useMemo(() => {
    const goals: ChoiceOption<Goal>[] = [
      {
        value: Goal.MUSCLE_GAIN_STRENGTH,
        label: t(
          "gymbro.addPlan.goalOptions.MUSCLE_GAIN_STRENGTH",
          "Strength for Muscle Gain",
        ),
      },
      {
        value: Goal.FAT_LOSS_CARDIO,
        label: t(
          "gymbro.addPlan.goalOptions.FAT_LOSS_CARDIO",
          "Cardio for Fat Loss",
        ),
      },
      {
        value: Goal.FAT_LOSS_HIIT,
        label: t("gymbro.addPlan.goalOptions.FAT_LOSS_HIIT", "HIIT for Fat Loss"),
      },
      {
        value: Goal.GENERAL_FITNESS,
        label: t(
          "gymbro.addPlan.goalOptions.GENERAL_FITNESS",
          "Functional Training",
        ),
      },
    ];
    const levels: ChoiceOption<Level>[] = [
      {
        value: Level.BEGINNER,
        label: t("gymbro.addPlan.levelOptions.beginner", "Beginner"),
      },
      {
        value: Level.INTERMEDIATE,
        label: t("gymbro.addPlan.levelOptions.intermediate", "Intermediate"),
      },
      {
        value: Level.ADVANCED,
        label: t("gymbro.addPlan.levelOptions.advanced", "Advanced"),
      },
    ];
    const genders: ChoiceOption<Gender>[] = [
      { value: Gender.MALE, label: t("gymbro.profile.male", "Male") },
      { value: Gender.FEMALE, label: t("gymbro.profile.female", "Female") },
    ];
    return { goals, levels, genders };
  }, [t]);
}
