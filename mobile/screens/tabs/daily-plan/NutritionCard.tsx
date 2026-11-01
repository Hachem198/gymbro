import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import Flame from "lucide-react-native/dist/esm/icons/flame";
import Utensils from "lucide-react-native/dist/esm/icons/utensils";
import Apple from "lucide-react-native/dist/esm/icons/apple";
import type { FitnessNutritionPlan } from "@/lib/types/fitness";

interface NutritionCardProps {
  nutritionPlan: FitnessNutritionPlan;
  onPress: () => void;
}

export const NutritionCard: React.FC<NutritionCardProps> = ({
  nutritionPlan,
  onPress,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  return (
    <TouchableOpacity
      className="mb-4 rounded-2xl p-4"
      style={{ backgroundColor: colors.fitnessBuddy.card }}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Header */}
      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View
            className="mr-3 h-8 w-8 items-center justify-center rounded-full"
            style={{ backgroundColor: "#FF9500" + "20" }}
          >
            <Flame size={16} color="#FF9500" />
          </View>
          <Text
            className="text-base font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.nutrition.dailyCalories")}
          </Text>
        </View>
        <Text
          className="text-lg font-bold"
          style={{ color: colors.fitnessBuddy.foreground }}
        >
          {nutritionPlan.caloriesPerDay.toFixed(0)} kcal
        </Text>
      </View>

      {/* Compact macros row */}
      <View className="mb-3 flex-row justify-between">
        <View className="items-center">
          <Text
            className="text-xs"
            style={{ color: colors.fitnessBuddy.mutedForeground }}
          >
            {t("fitnessBuddy.nutrition.protein")}
          </Text>
          <Text className="text-sm font-bold" style={{ color: "#FF6B6B" }}>
            {nutritionPlan.proteinsPerDay}g
          </Text>
        </View>
        <View className="items-center">
          <Text
            className="text-xs"
            style={{ color: colors.fitnessBuddy.mutedForeground }}
          >
            {t("fitnessBuddy.nutrition.carbs")}
          </Text>
          <Text className="text-sm font-bold" style={{ color: "#4ECDC4" }}>
            {nutritionPlan.carbohydratesPerDay}g
          </Text>
        </View>
        <View className="items-center">
          <Text
            className="text-xs"
            style={{ color: colors.fitnessBuddy.mutedForeground }}
          >
            {t("fitnessBuddy.nutrition.fat")}
          </Text>
          <Text className="text-sm font-bold" style={{ color: "#45B7D1" }}>
            {nutritionPlan.fatsPerDay}g
          </Text>
        </View>
      </View>

      {/* Meals preview */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Utensils size={14} color={colors.fitnessBuddy.mutedForeground} />
          <Text
            className="ml-1 text-xs"
            style={{ color: colors.fitnessBuddy.mutedForeground }}
          >
            {nutritionPlan.meals.length} meals
          </Text>
        </View>
        <View className="flex-row items-center">
          <Apple size={14} color={colors.fitnessBuddy.mutedForeground} />
          <Text
            className="ml-1 text-xs"
            style={{ color: colors.fitnessBuddy.mutedForeground }}
          >
            foods
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};
