import type BottomSheet from "@gorhom/bottom-sheet";
import type { PlanFormData } from "@/hooks/useAddPlanForm";
import { useBottomSheetVisibility } from "@/lib/store/useBottomSheetVisibility";
import Dumbbell from "lucide-react-native/dist/esm/icons/dumbbell";
import Home from "lucide-react-native/dist/esm/icons/house";
import Plus from "lucide-react-native/dist/esm/icons/plus";
import Sparkles from "lucide-react-native/dist/esm/icons/sparkles";
import Trophy from "lucide-react-native/dist/esm/icons/trophy";
import BarChart3 from "lucide-react-native/dist/esm/icons/chart-column";
import User from "lucide-react-native/dist/esm/icons/user";
import React, { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { TouchableOpacity, View, useWindowDimensions } from "react-native";
import { TabView } from "react-native-tab-view";
import { useThemeColors } from "../contexts/ThemeContext";
import "../styles/global.css";
import { AddPlanBottomSheet, AddWorkoutBottomSheet } from "../components/fitness";
import { useFitnessBuddyContext } from "../contexts/fitness-context";
import { FitnessBuddyOnboarding } from "./onboarding";
import { ChallengesTab } from "./tabs/challenges";
import { DailyPlanTab } from "./tabs/daily-plan";
import { OverviewTab } from "./tabs/overview";
import { PlansTab } from "./tabs/plans";
import { ProfileTab } from "./tabs/profile";
import { StatsTab } from "./tabs/stats";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type RouteKey =
  | "dailyPlan"
  | "overview"
  | "challenges"
  | "plans"
  | "stats"
  | "profile";

const HIDDEN_TAB_KEYS = new Set<RouteKey>(["challenges", "stats"]);
const SHOW_ADD_WORKOUT_BUTTON = false;

interface TabBarProps {
  navigationState: {
    index: number;
    routes: Array<{
      key: RouteKey;
      title: string;
      icon: React.ElementType;
    }>;
  };
  onIndexChange: (index: number) => void;
}

interface TabBarPropsWithAddWorkout extends TabBarProps {
  onAddWorkoutPress: () => void;
}

const TabBar: React.FC<TabBarPropsWithAddWorkout> = ({
  navigationState,
  onIndexChange,
  onAddWorkoutPress,
}) => {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const isAnyBottomSheetVisible = useBottomSheetVisibility(
    (state) => state.isAnyBottomSheetVisible,
  );

  // Don't render TabBar if any bottom sheet is visible
  if (isAnyBottomSheetVisible) {
    return null;
  }

  return (
    <View
      className="align-center absolute flex w-full justify-center"
      style={{
        bottom: insets.bottom + 6,
      }}
    >
      <View
        className="flex w-fit flex-row items-center justify-center gap-4 self-center rounded-full px-3 py-1.5"
        style={{
          backgroundColor: colors.fitnessBuddy.card,
          borderWidth: 1,
          borderColor: colors.fitnessBuddy.border,
        }}
      >
        {navigationState.routes.map((route, index) => {
          const isActive = index === navigationState.index;

          return (
            <TouchableOpacity
              key={route.key}
              className="w-10 items-center justify-center rounded-full p-2"
              style={{
                backgroundColor: isActive
                  ? colors.fitnessBuddy.primary
                  : "transparent",
              }}
              onPress={() => onIndexChange(index)}
            >
              <route.icon
                size={24}
                color={
                  isActive
                    ? colors.fitnessBuddy.foreground
                    : colors.fitnessBuddy.mutedForeground
                }
              />
            </TouchableOpacity>
          );
        })}
        {SHOW_ADD_WORKOUT_BUTTON ? (
          <TouchableOpacity
            className="w-10 items-center justify-center rounded-full p-2"
            onPress={onAddWorkoutPress}
          >
            <Plus size={24} color={colors.fitnessBuddy.mutedForeground} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

export const FitnessBuddyPageContent: React.FC = () => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const layout = useWindowDimensions();
  const { showOnboarding } = useFitnessBuddyContext();

  const [index, setIndex] = useState(0);
  const [shouldDefaultToManual, setShouldDefaultToManual] = useState(false);
  const addWorkoutBottomSheetRef = useRef<BottomSheet>(null);
  const addPlanBottomSheetRef = useRef<BottomSheet>(null);

  const handleAddWorkoutPress = React.useCallback(() => {
    addWorkoutBottomSheetRef.current?.snapToIndex(0);
  }, []);

  const handleAddWorkoutFromExerciseCompletion = React.useCallback(() => {
    setShouldDefaultToManual(true);
    addWorkoutBottomSheetRef.current?.snapToIndex(0);
  }, []);

  const handleAddPlanPress = React.useCallback(() => {
    addPlanBottomSheetRef.current?.snapToIndex(0);
  }, []);

  const handleManualPress = React.useCallback(() => {
    console.log("Manual workout entry selected");
  }, []);

  const handlePlanSubmit = React.useCallback((data: PlanFormData) => {
    console.log("Plan submitted:", data);
    // TODO: Implement plan submission logic
  }, []);

  const handlePlanCancel = React.useCallback(() => {
    console.log("Plan creation cancelled");
  }, []);

  const routes = useMemo(() => {
    const allRoutes: Array<{
      key: RouteKey;
      title: string;
      icon: React.ElementType;
    }> = [
      {
        key: "overview",
        title: t("fitnessBuddy.tabs.overview", "Overview"),
        icon: Home,
      },
      {
        key: "dailyPlan",
        title: t("fitnessBuddy.tabs.dailyPlan", "Daily Plan"),
        icon: Dumbbell,
      },
      {
        key: "challenges",
        title: t("fitnessBuddy.tabs.challenges", "Challenges"),
        icon: Trophy,
      },
      {
        key: "plans",
        title: t("fitnessBuddy.tabs.plans", "Plans"),
        icon: Sparkles,
      },
      {
        key: "stats",
        title: t("fitnessBuddy.tabs.stats", "Stats"),
        icon: BarChart3,
      },
      {
        key: "profile",
        title: t("fitnessBuddy.tabs.profile", "Profile"),
        icon: User,
      },
    ];

    const visibleRoutes = allRoutes.filter(
      (route) => !HIDDEN_TAB_KEYS.has(route.key),
    );
    console.log(
      "Fitness tabs visible:",
      visibleRoutes.map((route) => route.key).join(", "),
    );
    return visibleRoutes;
  }, [t]);

  const renderScene = React.useCallback(
    ({ route }: { route: { key: RouteKey } }) => {
      switch (route.key) {
        case "dailyPlan":
          return (
            <DailyPlanTab
              onExerciseCompleted={handleAddWorkoutFromExerciseCompletion}
            />
          );
        case "overview":
          return <OverviewTab onNavigateToTab={setIndex} />;
        case "challenges":
          return <ChallengesTab />;
        case "plans":
          return (
            <PlansTab
              onGeneratePlanPress={handleAddPlanPress}
              onExerciseCompleted={handleAddWorkoutFromExerciseCompletion}
            />
          );
        case "stats":
          return <StatsTab />;
        case "profile":
          return <ProfileTab />;
        default:
          return null;
      }
    },
    [handleAddWorkoutFromExerciseCompletion, handleAddPlanPress],
  );

  if (showOnboarding) {
    return <FitnessBuddyOnboarding />;
  }

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: colors.fitnessBuddy.background }}
    >
      <TabView
        navigationState={{ index, routes }}
        renderScene={renderScene}
        onIndexChange={setIndex}
        initialLayout={{ width: layout.width }}
        renderTabBar={() => null}
        swipeEnabled
        style={{ flex: 1 }}
        lazy={true}
        lazyPreloadDistance={1}
        removeClippedSubviews={true}
      />

      <TabBar
        navigationState={{ index, routes }}
        onIndexChange={setIndex}
        onAddWorkoutPress={handleAddWorkoutPress}
      />

      <AddWorkoutBottomSheet
        bottomSheetRef={addWorkoutBottomSheetRef}
        onManualPress={handleManualPress}
        defaultToManual={shouldDefaultToManual}
        fromCompletedExercise={shouldDefaultToManual}
        onClose={() => setShouldDefaultToManual(false)}
      />

      <AddPlanBottomSheet
        bottomSheetRef={addPlanBottomSheetRef}
        onSubmit={handlePlanSubmit}
        onCancel={handlePlanCancel}
      />
    </View>
  );
};
