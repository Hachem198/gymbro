import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import Plus from "lucide-react-native/dist/esm/icons/plus";
import Apple from "lucide-react-native/dist/esm/icons/apple";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import type { FitnessBuddyPlan } from "@/lib/types/fitness";
import { NutritionOverview, MealCard } from "./nutrition";

interface PlanNutritionTabProps {
  plan: FitnessBuddyPlan;
}

export const PlanNutritionTab: React.FC<PlanNutritionTabProps> = ({ plan }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [activeSection, setActiveSection] = useState<"overview" | "meals">(
    "overview",
  );

  if (!plan.nutritionPlan) {
    return (
      <View className="flex-1 items-center justify-center px-6">
        <View
          className="items-center rounded-2xl p-8"
          style={{ backgroundColor: colors.fitnessBuddy.card }}
        >
          <Apple size={48} color={colors.fitnessBuddy.mutedForeground} />
          <Text
            className="mt-4 text-center text-lg font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.nutrition.noPlan")}
          </Text>
          <Text
            className="mt-2 text-center text-sm"
            style={{ color: colors.fitnessBuddy.mutedForeground }}
          >
            {t("fitnessBuddy.nutrition.noPlanDescription")}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: colors.fitnessBuddy.background }}
    >
      {/* Section Tabs */}
      <View className="mx-6 mb-4 flex-row gap-3">
        <TouchableOpacity
          className="flex-1 items-center rounded-2xl py-3"
          style={{
            backgroundColor:
              activeSection === "overview"
                ? colors.fitnessBuddy.primary
                : colors.fitnessBuddy.muted,
          }}
          onPress={() => setActiveSection("overview")}
          activeOpacity={0.8}
        >
          <Text
            className="text-base font-semibold"
            style={{
              color:
                activeSection === "overview"
                  ? colors.fitnessBuddy.foreground
                  : colors.fitnessBuddy.mutedForeground,
            }}
          >
            {t("fitnessBuddy.nutrition.overview")}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 items-center rounded-2xl py-3"
          style={{
            backgroundColor:
              activeSection === "meals"
                ? colors.fitnessBuddy.primary
                : colors.fitnessBuddy.muted,
          }}
          onPress={() => setActiveSection("meals")}
          activeOpacity={0.8}
        >
          <Text
            className="text-base font-semibold"
            style={{
              color:
                activeSection === "meals"
                  ? colors.fitnessBuddy.foreground
                  : colors.fitnessBuddy.mutedForeground,
            }}
          >
            {t("fitnessBuddy.nutrition.meals")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {activeSection === "overview" ? (
        <NutritionOverview nutritionPlan={plan.nutritionPlan} />
      ) : (
        <ScrollView
          className="flex-1"
          style={{ backgroundColor: colors.fitnessBuddy.background }}
          showsVerticalScrollIndicator={false}
        >
          <View className="px-6 py-4">
            <Text
              className="mb-4 text-lg font-bold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {t("fitnessBuddy.nutrition.dailyMeals")}
            </Text>

            {plan.nutritionPlan.meals.map((meal, index) => (
              <MealCard
                key={index}
                meal={meal}
                mealIndex={index}
                onPress={() => {
                  // TODO: Navigate to meal details
                  console.log("Meal pressed:", meal.name);
                }}
              />
            ))}

            {/* Add Meal Button */}
            <TouchableOpacity
              className="mb-6 flex-row items-center justify-center rounded-2xl py-4"
              style={{
                backgroundColor: colors.fitnessBuddy.primary + "20",
                borderWidth: 1,
                borderColor: colors.fitnessBuddy.primary,
                borderStyle: "dashed",
              }}
              onPress={() => {
                // TODO: Add new meal
                console.log("Add meal pressed");
              }}
              activeOpacity={0.8}
            >
              <Plus
                size={20}
                color={colors.fitnessBuddy.primary}
                style={{ marginRight: 8 }}
              />
              <Text
                className="text-base font-semibold"
                style={{ color: colors.fitnessBuddy.primary }}
              >
                {t("fitnessBuddy.nutrition.addMeal")}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </View>
  );
};
