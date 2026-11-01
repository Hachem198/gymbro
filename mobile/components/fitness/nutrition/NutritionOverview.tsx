import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import Flame from "lucide-react-native/dist/esm/icons/flame";
import Utensils from "lucide-react-native/dist/esm/icons/utensils";
import Apple from "lucide-react-native/dist/esm/icons/apple";
import type { FitnessNutritionPlan } from "@/lib/types/fitness";
import { MacroProgressBar } from "./MacroProgressBar";
import { NutritionCard } from "./NutritionCard";

interface NutritionOverviewProps {
  nutritionPlan: FitnessNutritionPlan;
  currentIntake?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

export const NutritionOverview: React.FC<NutritionOverviewProps> = ({
  nutritionPlan,
  currentIntake,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  // Use current intake if available, otherwise show targets
  const calories = currentIntake?.calories || nutritionPlan.caloriesPerDay;
  const protein = currentIntake?.protein || nutritionPlan.proteinsPerDay;
  const carbs = currentIntake?.carbs || nutritionPlan.carbohydratesPerDay;
  const fat = currentIntake?.fat || nutritionPlan.fatsPerDay;

  const macroData = [
    {
      label: t("fitnessBuddy.nutrition.protein"),
      current: protein,
      target: nutritionPlan.proteinsPerDay,
      unit: "g",
      color: "#FF6B6B",
      icon: undefined, // We'll add protein icon later
    },
    {
      label: t("fitnessBuddy.nutrition.carbs"),
      current: carbs,
      target: nutritionPlan.carbohydratesPerDay,
      unit: "g",
      color: "#4ECDC4",
      icon: undefined, // We'll add carbs icon later
    },
    {
      label: t("fitnessBuddy.nutrition.fat"),
      current: fat,
      target: nutritionPlan.fatsPerDay,
      unit: "g",
      color: "#45B7D1",
      icon: undefined, // We'll add fat icon later
    },
  ];

  return (
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: colors.fitnessBuddy.background }}
      showsVerticalScrollIndicator={false}
    >
      <View className="px-6 py-4">
        {/* Daily Calories Card */}
        <View className="mb-6">
          <NutritionCard
            title={t("fitnessBuddy.nutrition.dailyCalories")}
            value={calories}
            unit="kcal"
            icon={Flame}
            color="#FF9500"
            subtitle={t("fitnessBuddy.nutrition.target")}
          />
        </View>

        {/* Macro Progress Bars */}
        <View className="mb-6">
          <Text
            className="mb-4 text-lg font-bold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.nutrition.macros")}
          </Text>
          {macroData.map((macro) => (
            <MacroProgressBar
              key={macro.label}
              label={macro.label}
              current={macro.current}
              target={macro.target}
              unit={macro.unit}
              color={macro.color}
              icon={macro.icon}
            />
          ))}
        </View>

        {/* Quick Stats */}
        <View className="mb-6">
          <Text
            className="mb-4 text-lg font-bold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.nutrition.quickStats")}
          </Text>
          <View className="flex-row justify-between">
            <View className="mr-2 flex-1">
              <NutritionCard
                title={t("fitnessBuddy.nutrition.meals")}
                value={nutritionPlan.meals.length}
                unit=""
                icon={Utensils}
                color="#96CEB4"
                subtitle={t("fitnessBuddy.nutrition.planned")}
              />
            </View>
            <View className="ml-2 flex-1">
              <NutritionCard
                title={t("fitnessBuddy.nutrition.foods")}
                value={nutritionPlan.meals.reduce(
                  (total, meal) => total + meal.foods.length,
                  0,
                )}
                unit=""
                icon={Apple}
                color="#DDA0DD"
                subtitle={t("fitnessBuddy.nutrition.total")}
              />
            </View>
          </View>
        </View>

        {/* Notes */}
        {nutritionPlan.notes && (
          <View
            className="rounded-2xl p-4"
            style={{ backgroundColor: colors.fitnessBuddy.card }}
          >
            <Text
              className="mb-2 text-base font-semibold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {t("fitnessBuddy.nutrition.notes")}
            </Text>
            <Text
              className="text-sm leading-5"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {nutritionPlan.notes}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};
