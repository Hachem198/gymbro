import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useThemeColors } from "@/contexts/ThemeContext";
import Utensils from "lucide-react-native/dist/esm/icons/utensils";
import Clock from "lucide-react-native/dist/esm/icons/clock";
import Zap from "lucide-react-native/dist/esm/icons/zap";

interface SuggestedMealProps {
  name: string;
  calories: number;
  time: string;
  foods: Array<{
    name: string;
    quantity: number;
    unit: string;
  }>;
  onPress?: () => void;
}

export const SuggestedMeal: React.FC<SuggestedMealProps> = ({
  name,
  calories,
  time,
  foods,
  onPress,
}) => {
  const colors = useThemeColors();

  const formatFoods = () => {
    return foods
      .map((food) => `${food.name} (${food.quantity}${food.unit})`)
      .join(", ");
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      className="mb-3 rounded-3xl p-4"
      style={{
        backgroundColor: colors.gymbro.card,
      }}
      disabled={!onPress}
    >
      <View className="mb-3 flex-row items-start justify-between">
        <View className="flex-1">
          <Text
            className="mb-1 text-base font-semibold"
            style={{ color: colors.gymbro.foreground }}
          >
            {name}
          </Text>
          <View className="flex-row items-center">
            <Clock size={14} color={colors.gymbro.mutedForeground} />
            <Text
              className="ml-1 text-sm"
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {time}
            </Text>
          </View>
        </View>
        <View
          className="rounded-2xl p-2"
          style={{ backgroundColor: colors.gymbro.primary + "20" }}
        >
          <Utensils size={20} color={colors.gymbro.primary} />
        </View>
      </View>

      <View className="mb-3">
        <Text
          className="text-sm"
          style={{ color: colors.gymbro.mutedForeground }}
          numberOfLines={2}
        >
          {formatFoods()}
        </Text>
      </View>

      {calories > 0 && (
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Zap size={16} color={colors.gymbro.mutedForeground} />
            <Text
              className="ml-1 text-sm font-medium"
              style={{ color: colors.gymbro.primary }}
            >
              {calories} cal daily target
            </Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
};
