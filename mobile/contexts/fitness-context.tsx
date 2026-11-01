import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  FitnessBuddyPlan,
  FitnessBuddyScheduleWorkout,
  FitnessPlanExercise,
  FitnessStatsWithChallenges,
} from "@/lib/types/fitness";
import {
  deriveStatsWithChallenges,
  useFitnessStore,
} from "../lib/fitness-store";

const FitnessBuddyContext = createContext<FitnessBuddyContextValue | undefined>(
  undefined,
);

interface SuggestedMeal {
  name: string;
  calories: number;
  time: string;
  foods: Array<{ name: string; quantity: number; unit: string }>;
}

interface FitnessBuddyContextValue {
  showOnboarding: boolean;
  setShowOnboarding: React.Dispatch<React.SetStateAction<boolean>>;
  isGeneratingPlan: boolean;
  setIsGeneratingPlan: React.Dispatch<React.SetStateAction<boolean>>;
  statsWithChallenges: FitnessStatsWithChallenges | undefined;
  plans: FitnessBuddyPlan[] | undefined;
  upcomingWorkouts: FitnessBuddyScheduleWorkout[] | undefined;
  suggestedMeals: SuggestedMeal[] | undefined;
  dailyCaloriesTarget: number | undefined;
  isLoading: boolean;
  getExerciseDetails: (exerciceId: string) => FitnessPlanExercise | undefined;
}

const mealTime = (name: string): string => {
  if (name === "Breakfast") return "8:00 AM";
  if (name === "Lunch") return "1:00 PM";
  if (name === "Dinner") return "7:00 PM";
  return "Snack";
};

export const FitnessBuddyProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const profile = useFitnessStore((state) => state.profile);
  const plans = useFitnessStore((state) => state.plans);
  const planWorkouts = useFitnessStore((state) => state.planWorkouts);
  const loggedWorkouts = useFitnessStore((state) => state.loggedWorkouts);
  const challenges = useFitnessStore((state) => state.challenges);

  useEffect(() => {
    setShowOnboarding(profile === null);
  }, [profile]);

  const statsWithChallenges = useMemo(
    () => deriveStatsWithChallenges(challenges, loggedWorkouts),
    [challenges, loggedWorkouts],
  );

  const upcomingWorkouts = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return planWorkouts
      .filter((workout) => workout.date >= start.getTime() && !workout.completed)
      .sort((a, b) => a.date - b.date)
      .slice(0, 3);
  }, [planWorkouts]);

  const suggestedMealsData = useMemo(() => {
    const meals: SuggestedMeal[] = [];
    let dailyCaloriesTarget = 0;
    for (const plan of plans) {
      if (!plan.nutritionPlan || meals.length >= 3) continue;
      if (dailyCaloriesTarget === 0) {
        dailyCaloriesTarget = plan.nutritionPlan.caloriesPerDay;
      }
      for (const meal of plan.nutritionPlan.meals) {
        if (meals.length >= 3) break;
        meals.push({
          name: meal.name,
          calories: 0,
          time: mealTime(meal.name),
          foods: meal.foods,
        });
      }
    }
    return { meals, dailyCaloriesTarget };
  }, [plans]);

  const getExerciseDetails = useCallback(
    (exerciseId: string): FitnessPlanExercise | undefined => {
      for (const plan of plans) {
        const match = plan.exercises.find(
          (exercise) => exercise.exerciseId === exerciseId,
        );
        if (match) return match;
      }
      return undefined;
    },
    [plans],
  );

  const contextValue = useMemo(
    () => ({
      showOnboarding,
      setShowOnboarding,
      isGeneratingPlan,
      setIsGeneratingPlan,
      getExerciseDetails,
      statsWithChallenges,
      plans,
      upcomingWorkouts,
      suggestedMeals: suggestedMealsData.meals,
      dailyCaloriesTarget: suggestedMealsData.dailyCaloriesTarget,
      isLoading: false,
    }),
    [
      showOnboarding,
      isGeneratingPlan,
      getExerciseDetails,
      statsWithChallenges,
      plans,
      upcomingWorkouts,
      suggestedMealsData,
    ],
  );

  return (
    <FitnessBuddyContext.Provider value={contextValue}>
      {children}
    </FitnessBuddyContext.Provider>
  );
};

export const useFitnessBuddyContext = (): FitnessBuddyContextValue => {
  const context = useContext(FitnessBuddyContext);
  if (context === undefined) {
    throw new Error(
      "useFitnessBuddyContext must be used within a FitnessBuddyProvider",
    );
  }
  return context;
};
