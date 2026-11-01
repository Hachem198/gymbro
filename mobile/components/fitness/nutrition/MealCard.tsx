import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Sun from "lucide-react-native/dist/esm/icons/sun";
import Utensils from "lucide-react-native/dist/esm/icons/utensils";
import Moon from "lucide-react-native/dist/esm/icons/moon";
import Coffee from "lucide-react-native/dist/esm/icons/coffee";
import Apple from "lucide-react-native/dist/esm/icons/apple";
import { useThemeColors } from "@/contexts/ThemeContext";
import type { FitnessNutritionPlan } from "@/lib/types/fitness";

interface MealCardProps {
  meal: FitnessNutritionPlan["meals"][0];
  mealIndex: number;
  onPress?: () => void;
}

export const MealCard: React.FC<MealCardProps> = ({
  meal,
  mealIndex,
  onPress,
}) => {
  const colors = useThemeColors();

  const getMealIcon = (mealName: string) => {
    const name = mealName.toLowerCase();
    if (name.includes("breakfast")) return Sun;
    if (name.includes("lunch")) return Utensils;
    if (name.includes("dinner")) return Moon;
    if (name.includes("snack")) return Coffee;
    return Apple;
  };

  const getMealColor = (mealIndex: number) => {
    const colors = [
      "#FF6B6B", // Red
      "#4ECDC4", // Teal
      "#45B7D1", // Blue
      "#96CEB4", // Green
      "#FFEAA7", // Yellow
      "#DDA0DD", // Plum
    ];
    return colors[mealIndex % colors.length];
  };

  const mealColor = getMealColor(mealIndex);
  const MealIcon = getMealIcon(meal.name);

  const CardContent = () => (
    <View
      className="mb-3 rounded-2xl p-4"
      style={{ backgroundColor: colors.fitnessBuddy.card }}
    >
      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View
            className="mr-3 h-10 w-10 items-center justify-center rounded-full"
            style={{ backgroundColor: mealColor + "20" }}
          >
            <MealIcon size={20} color={mealColor} />
          </View>
          <Text
            className="text-base font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {meal.name}
          </Text>
        </View>
        <Text
          className="text-xs font-medium"
          style={{ color: colors.fitnessBuddy.mutedForeground }}
        >
          {meal.foods.length} items
        </Text>
      </View>

      <View className="space-y-2">
        {meal.foods.map((food, index) => (
          <View
            key={index}
            className="flex-row items-center justify-between rounded-lg p-2"
            style={{ backgroundColor: colors.fitnessBuddy.muted + "30" }}
          >
            <Text
              className="flex-1 text-sm font-medium"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {food.name}
            </Text>
            <Text className="text-sm font-bold" style={{ color: mealColor }}>
              {food.quantity} {food.unit}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <CardContent />
      </TouchableOpacity>
    );
  }

  return <CardContent />;
};
