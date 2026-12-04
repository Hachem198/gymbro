import type { Profile } from "@gymbro/models";
import { getCalendars } from "expo-localization";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";
import type {
  GymbroPlan,
  GymbroScheduleWorkout,
  FitnessPlanExercise,
  FitnessStatsWithChallenges,
} from "@/lib/types/fitness";
import { ApiError, api } from "../lib/api";
import { mapServerPlan, type ServerPlan } from "../lib/mapServerPlan";
import {
  deriveStatsWithChallenges,
  useFitnessStore,
} from "../lib/fitness-store";
import { getToken } from "../lib/session";
import { useThemeColors } from "./ThemeContext";

const GymbroContext = createContext<GymbroContextValue | undefined>(
  undefined,
);

interface SuggestedMeal {
  name: string;
  calories: number;
  time: string;
  foods: Array<{ name: string; quantity: number; unit: string }>;
}

interface GymbroContextValue {
  showOnboarding: boolean;
  setShowOnboarding: React.Dispatch<React.SetStateAction<boolean>>;
  isGeneratingPlan: boolean;
  setIsGeneratingPlan: React.Dispatch<React.SetStateAction<boolean>>;
  statsWithChallenges: FitnessStatsWithChallenges | undefined;
  plans: GymbroPlan[] | undefined;
  upcomingWorkouts: GymbroScheduleWorkout[] | undefined;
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

type ProfileGate = "loading" | "ready" | "error";

function deviceTimeZone(): string {
  return (
    getCalendars()[0]?.timeZone ??
    Intl.DateTimeFormat().resolvedOptions().timeZone
  );
}

async function loadPlans(): Promise<void> {
  const summaries = await api<{ id: number }[]>("/plans");
  console.log("Loaded plans", summaries.length);
  const details = await Promise.all(
    summaries.map((plan) => api<ServerPlan>(`/plans/${plan.id}`)),
  );
  const mapped = details.map((plan) => mapServerPlan(plan));
  useFitnessStore.getState().replacePlans(
    mapped.map((item) => item.plan),
    mapped.flatMap((item) => item.workouts),
  );
}

function profileToStoreInput(profile: Profile) {
  return {
    gender: profile.gender,
    level: profile.level,
    heightCm: profile.heightCm,
    weightKg: profile.weightKg,
    yearOfBirth: profile.yearOfBirth,
    overallGoal: profile.goal,
    timeZone: deviceTimeZone(),
  };
}

function ProfileGateView({
  gate,
  onRetry,
}: {
  gate: "loading" | "error";
  onRetry: () => void;
}) {
  const colors = useThemeColors();
  const { t } = useTranslation();

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 24,
        backgroundColor: colors.gymbro.background,
      }}
    >
      {gate === "loading" ? (
        <ActivityIndicator color={colors.gymbro.primary} />
      ) : (
        <>
          <Text
            style={{
              color: colors.gymbro.foreground,
              fontSize: 18,
              fontWeight: "600",
              textAlign: "center",
              marginBottom: 16,
            }}
          >
            {t("gymbro.profile.loadError", "Impossible de charger le profil")}
          </Text>
          <TouchableOpacity
            style={{
              backgroundColor: colors.gymbro.primary,
              borderRadius: 999,
              paddingHorizontal: 32,
              paddingVertical: 16,
            }}
            onPress={onRetry}
            activeOpacity={0.85}
          >
            <Text
              style={{
                color: colors.gymbro.primaryForeground,
                fontSize: 18,
                fontWeight: "600",
              }}
            >
              {t("gymbro.profile.retry", "Réessayer")}
            </Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

export const GymbroProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [profileGate, setProfileGate] = useState<ProfileGate>("loading");
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const profile = useFitnessStore((state) => state.profile);
  const plans = useFitnessStore((state) => state.plans);
  const planWorkouts = useFitnessStore((state) => state.planWorkouts);
  const loggedWorkouts = useFitnessStore((state) => state.loggedWorkouts);
  const challenges = useFitnessStore((state) => state.challenges);
  const upsertProfile = useFitnessStore((state) => state.upsertProfile);
  const profileRequest = useRef(0);

  useEffect(() => {
    if (profile !== null) setShowOnboarding(false);
  }, [profile]);

  const loadProfile = useCallback(async () => {
    const requestId = profileRequest.current + 1;
    profileRequest.current = requestId;
    setProfileGate("loading");

    try {
      const token = await getToken();
      if (profileRequest.current !== requestId) return;

      if (!token) {
        console.log("No stored session");
        setShowOnboarding(useFitnessStore.getState().profile === null);
        setProfileGate("ready");
        return;
      }

      const remote = await api<Profile>("/profile");
      if (profileRequest.current !== requestId) return;

      setShowOnboarding(false);
      upsertProfile(profileToStoreInput(remote));
      console.log("Profile loaded");
      try {
        await loadPlans();
      } catch (planError) {
        console.error("Failed to load plans", planError);
        Toast.show({
          type: "error",
          text1:
            planError instanceof Error ? planError.message : "Failed to load plans",
        });
      }
      if (profileRequest.current !== requestId) return;
      setProfileGate("ready");
    } catch (error) {
      if (profileRequest.current !== requestId) return;

      if (error instanceof ApiError && error.statusCode === 404) {
        console.log("No profile, showing onboarding");
        setShowOnboarding(true);
        setProfileGate("ready");
        return;
      }

      console.error("Failed to load profile", error);
      Toast.show({
        type: "error",
        text1: error instanceof Error ? error.message : "Erreur",
      });
      setProfileGate("error");
    }
  }, [upsertProfile]);

  useEffect(() => {
    void loadProfile();
    return () => {
      profileRequest.current += 1;
    };
  }, [loadProfile]);

  const statsWithChallenges = useMemo(
    () =>
      deriveStatsWithChallenges(
        challenges,
        loggedWorkouts,
        planWorkouts,
        profile
          ? {
              heightCm: profile.heightCm,
              weightKg: profile.weightKg,
              gender: profile.gender === "female" ? "female" : "male",
            }
          : undefined,
      ),
    [challenges, loggedWorkouts, planWorkouts, profile],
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
    <GymbroContext.Provider value={contextValue}>
      {profileGate === "ready" ? (
        children
      ) : (
        <ProfileGateView gate={profileGate} onRetry={() => void loadProfile()} />
      )}
    </GymbroContext.Provider>
  );
};

export const useGymbroContext = (): GymbroContextValue => {
  const context = useContext(GymbroContext);
  if (context === undefined) {
    throw new Error(
      "useGymbroContext must be used within a GymbroProvider",
    );
  }
  return context;
};
