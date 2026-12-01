import { Gender, Goal, Level } from "@/lib/config/fitness";
import type { Profile } from "@gymbro/models";
import { getCalendars } from "expo-localization";
import { useFitnessStore } from "../../lib/fitness-store";
import React, { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import PagerView from "react-native-pager-view";
import Toast from "react-native-toast-message";
import { useThemeColors } from "../../contexts/ThemeContext";
import { api } from "../../lib/api";
import { BirthYearStep } from "./steps/birth-year-step";
import { GenderStep } from "./steps/gender-step";
import { HealthConditionStep } from "./steps/health-condition-step";
import { HeightStep } from "./steps/height-step";
import { OverallGoalStep } from "./steps/overall-goal-step";
import { WeightStep } from "./steps/weight-step";
import { WelcomeStep } from "./steps/welcome";
import { convertHeight, convertWeight } from "./utils";

const steps = [
  { title: "welcome", key: "welcome", step: 0, component: WelcomeStep },
  { title: "gender", key: "gender", step: 1, component: GenderStep },
  { title: "weight", key: "weight", step: 2, component: WeightStep },
  { title: "height", key: "height", step: 3, component: HeightStep },
  { title: "birthYear", key: "birthYear", step: 4, component: BirthYearStep },
  {
    title: "overallGoal",
    key: "overallGoal",
    step: 5,
    component: OverallGoalStep,
  },
  {
    title: "healthCondition",
    key: "healthCondition",
    step: 6,
    component: HealthConditionStep,
  },
];

export function GymbroOnboarding() {
  const pagerRef = useRef<PagerView>(null);
  const [weight, setWeight] = useState("70");
  const [height, setHeight] = useState("170");
  const [yearOfBirth, setYearOfBirth] = useState(
    (new Date().getFullYear() - 25).toString(),
  );
  const [weightUnit, setWeightUnit] = useState("kg");
  const [heightUnit, setHeightUnit] = useState("cm");
  const [overallGoal, setOverallGoal] = useState<Goal>(
    Goal.MUSCLE_GAIN_STRENGTH,
  );
  const [gender, setGender] = useState<Gender>(Gender.MALE);
  const [healthCondition, setHealthCondition] = useState("");
  const upsertUserProfile = useFitnessStore((state) => state.upsertProfile);
  const savingRef = useRef(false);

  const timezone =
    getCalendars()[0].timeZone ??
    Intl.DateTimeFormat().resolvedOptions().timeZone;

  const goToPage = (page: number) => {
    pagerRef.current?.setPage(page);
  };
  const colors = useThemeColors();
  const handleFinishOnboarding = async () => {
    if (savingRef.current) return;
    savingRef.current = true;
    try {
      const saved = await api<Profile>("/profile", {
        method: "PUT",
        body: {
          gender,
          level: Level.INTERMEDIATE,
          goal: overallGoal,
          heightCm:
            heightUnit === "cm"
              ? parseInt(height)
              : parseInt(convertHeight(height, heightUnit, "cm")),
          weightKg:
            weightUnit === "kg"
              ? parseInt(weight)
              : parseInt(convertWeight(weight, weightUnit, "kg")),
          yearOfBirth: parseInt(yearOfBirth),
        },
      });
      upsertUserProfile({
        gender: saved.gender,
        level: saved.level,
        heightCm: saved.heightCm,
        weightKg: saved.weightKg,
        yearOfBirth: saved.yearOfBirth,
        overallGoal: saved.goal,
        timeZone: timezone,
      });
      console.log("Onboarding profile saved");
    } catch (error) {
      console.error("Failed to save onboarding profile", error);
      Toast.show({
        type: "error",
        text1: error instanceof Error ? error.message : "Erreur",
      });
    } finally {
      savingRef.current = false;
    }
  };

  return (
    <PagerView
      style={[
        styles.container,
        { backgroundColor: colors.gymbro.background },
      ]}
      initialPage={0}
      ref={pagerRef}
    >
      {steps.map(({ key, step, component: StepComponent }, index) => (
        <View key={key} style={styles.page}>
          <StepComponent
            gender={gender}
            setGender={setGender}
            currentStep={step - 1}
            totalSteps={steps.length - 1}
            weight={weight}
            setWeight={setWeight}
            weightUnit={weightUnit}
            setWeightUnit={setWeightUnit}
            height={height}
            setHeight={setHeight}
            heightUnit={heightUnit}
            setHeightUnit={setHeightUnit}
            yearOfBirth={yearOfBirth}
            setYearOfBirth={setYearOfBirth}
            overallGoal={overallGoal}
            setOverallGoal={setOverallGoal}
            healthCondition={healthCondition}
            setHealthCondition={setHealthCondition}
            onNext={
              index === steps.length - 1
                ? handleFinishOnboarding
                : () => goToPage(step + 1)
            }
            onBack={() => goToPage(step - 1)}
          />
        </View>
      ))}
    </PagerView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1 },
  page: { flex: 1 },
  text: { fontSize: 20, color: "white", textAlign: "center" },
});
