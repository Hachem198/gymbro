import React from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import Flame from "lucide-react-native/dist/esm/icons/flame";
import Utensils from "lucide-react-native/dist/esm/icons/utensils";
import Apple from "lucide-react-native/dist/esm/icons/apple";
import X from "lucide-react-native/dist/esm/icons/x";
import { MacroProgressBar } from "../../../components/fitness/nutrition/MacroProgressBar";
import type { FitnessNutritionPlan } from "@/lib/types/fitness";

interface NutritionModalProps {
  visible: boolean;
  nutritionPlan: FitnessNutritionPlan;
  onClose: () => void;
}

export const NutritionModal: React.FC<NutritionModalProps> = ({
  visible,
  nutritionPlan,
  onClose,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View
        className="flex-1"
        style={{ backgroundColor: colors.fitnessBuddy.background }}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 pb-4 pt-12">
          <View className="flex-1">
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {t("fitnessBuddy.nutrition.dailyCalories")}
            </Text>
            <Text
              className="text-base"
              style={{ color: colors.fitnessBuddy.mutedForeground }}
            >
              {nutritionPlan.caloriesPerDay} kcal • {nutritionPlan.meals.length}{" "}
              meals
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            className="h-10 w-10 items-center justify-center rounded-full"
            style={{ backgroundColor: colors.fitnessBuddy.muted }}
            activeOpacity={0.8}
          >
            <X size={24} color={colors.fitnessBuddy.foreground} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="px-6 py-4">
            {/* Daily Calories Card */}
            <View className="mb-6">
              <View
                className="rounded-2xl p-4"
                style={{ backgroundColor: colors.fitnessBuddy.card }}
              >
                <View className="mb-3 flex-row items-center">
                  <View
                    className="mr-3 h-10 w-10 items-center justify-center rounded-full"
                    style={{ backgroundColor: "#FF9500" + "20" }}
                  >
                    <Flame size={20} color="#FF9500" />
                  </View>
                  <View>
                    <Text
                      className="text-lg font-semibold"
                      style={{ color: colors.fitnessBuddy.foreground }}
                    >
                      {t("fitnessBuddy.nutrition.dailyCalories")}
                    </Text>
                    <Text
                      className="text-sm"
                      style={{ color: colors.fitnessBuddy.mutedForeground }}
                    >
                      {t("fitnessBuddy.nutrition.target")}
                    </Text>
                  </View>
                </View>
                <Text
                  className="text-3xl font-bold"
                  style={{ color: colors.fitnessBuddy.foreground }}
                >
                  {nutritionPlan.caloriesPerDay} kcal
                </Text>
              </View>
            </View>

            {/* Macros */}
            <View className="mb-6">
              <Text
                className="mb-4 text-lg font-bold"
                style={{ color: colors.fitnessBuddy.foreground }}
              >
                {t("fitnessBuddy.nutrition.macros")}
              </Text>
              <View
                className="rounded-2xl p-4"
                style={{ backgroundColor: colors.fitnessBuddy.card }}
              >
                <MacroProgressBar
                  label={t("fitnessBuddy.nutrition.protein")}
                  current={nutritionPlan.proteinsPerDay}
                  target={nutritionPlan.proteinsPerDay}
                  unit="g"
                  color="#FF6B6B"
                  icon={undefined}
                />
                <MacroProgressBar
                  label={t("fitnessBuddy.nutrition.carbs")}
                  current={nutritionPlan.carbohydratesPerDay}
                  target={nutritionPlan.carbohydratesPerDay}
                  unit="g"
                  color="#4ECDC4"
                  icon={undefined}
                />
                <MacroProgressBar
                  label={t("fitnessBuddy.nutrition.fat")}
                  current={nutritionPlan.fatsPerDay}
                  target={nutritionPlan.fatsPerDay}
                  unit="g"
                  color="#45B7D1"
                  icon={undefined}
                />
              </View>
            </View>

            {/* Meals */}
            <View className="mb-6">
              <Text
                className="mb-4 text-lg font-bold"
                style={{ color: colors.fitnessBuddy.foreground }}
              >
                {t("fitnessBuddy.nutrition.dailyMeals")}
              </Text>
              {nutritionPlan.meals.map((meal, index) => (
                <View
                  key={index}
                  className="mb-4 rounded-2xl p-4"
                  style={{ backgroundColor: colors.fitnessBuddy.card }}
                >
                  <View className="mb-3 flex-row items-center">
                    <View
                      className="mr-3 h-8 w-8 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: colors.fitnessBuddy.primary + "20",
                      }}
                    >
                      <Utensils size={16} color={colors.fitnessBuddy.primary} />
                    </View>
                    <Text
                      className="text-lg font-semibold"
                      style={{ color: colors.fitnessBuddy.foreground }}
                    >
                      {meal.name}
                    </Text>
                  </View>
                  <View className="space-y-2">
                    {meal.foods.map((food, foodIndex) => (
                      <View
                        key={foodIndex}
                        className="flex-row items-center justify-between rounded-lg p-2"
                        style={{
                          backgroundColor: colors.fitnessBuddy.background,
                        }}
                      >
                        <View className="flex-row items-center">
                          <Apple
                            size={14}
                            color={colors.fitnessBuddy.mutedForeground}
                          />
                          <Text
                            className="ml-2 text-sm font-medium"
                            style={{
                              color: colors.fitnessBuddy.foreground,
                            }}
                          >
                            {food.name}
                          </Text>
                        </View>
                        <Text
                          className="text-sm font-bold"
                          style={{ color: colors.fitnessBuddy.primary }}
                        >
                          {food.quantity} {food.unit}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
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
      </View>
    </Modal>
  );
};
