import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import X from "lucide-react-native/dist/esm/icons/x";
import ChevronRight from "lucide-react-native/dist/esm/icons/chevron-right";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";

interface FoodItemProps {
  name: string;
  quantity: number;
  unit: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  onPress?: () => void;
  onRemove?: () => void;
  isSelected?: boolean;
}

export const FoodItem: React.FC<FoodItemProps> = ({
  name,
  quantity,
  unit,
  calories,
  protein,
  carbs,
  fat,
  onPress,
  onRemove,
  isSelected = false,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  const CardContent = () => (
    <View
      className="mb-2 rounded-xl p-3"
      style={{
        backgroundColor: isSelected
          ? colors.gymbro.primary + "20"
          : colors.gymbro.card,
        borderWidth: isSelected ? 1 : 0,
        borderColor: isSelected ? colors.gymbro.primary : "transparent",
      }}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text
            className="text-sm font-semibold"
            style={{ color: colors.gymbro.foreground }}
          >
            {name}
          </Text>
          <Text
            className="text-xs"
            style={{ color: colors.gymbro.mutedForeground }}
          >
            {quantity} {unit}
          </Text>
        </View>

        <View className="flex-row items-center">
          {calories && (
            <View className="mr-3 items-center">
              <Text
                className="text-xs font-bold"
                style={{ color: colors.gymbro.foreground }}
              >
                {calories}
              </Text>
              <Text
                className="text-xs"
                style={{ color: colors.gymbro.mutedForeground }}
              >
                {t("gymbro.nutrition.caloriesShort", "cal")}
              </Text>
            </View>
          )}

          {onRemove && (
            <TouchableOpacity
              onPress={onRemove}
              className="ml-2 h-6 w-6 items-center justify-center rounded-full"
              style={{
                backgroundColor: colors.gymbro.destructive + "20",
              }}
              activeOpacity={0.7}
            >
              <X size={14} color={colors.gymbro.destructive} />
            </TouchableOpacity>
          )}

          {onPress && !onRemove && (
            <ChevronRight
              size={16}
              color={colors.gymbro.mutedForeground}
            />
          )}
        </View>
      </View>

      {(protein || carbs || fat) && (
        <View className="mt-2 flex-row justify-between">
          {protein && (
            <View className="items-center">
              <Text className="text-xs font-bold" style={{ color: "#FF6B6B" }}>
                {protein}g
              </Text>
              <Text
                className="text-xs"
                style={{ color: colors.gymbro.mutedForeground }}
              >
                {t("gymbro.nutrition.protein", "Protein")}
              </Text>
            </View>
          )}
          {carbs && (
            <View className="items-center">
              <Text className="text-xs font-bold" style={{ color: "#4ECDC4" }}>
                {carbs}g
              </Text>
              <Text
                className="text-xs"
                style={{ color: colors.gymbro.mutedForeground }}
              >
                {t("gymbro.nutrition.carbs", "Carbs")}
              </Text>
            </View>
          )}
          {fat && (
            <View className="items-center">
              <Text className="text-xs font-bold" style={{ color: "#45B7D1" }}>
                {fat}g
              </Text>
              <Text
                className="text-xs"
                style={{ color: colors.gymbro.mutedForeground }}
              >
                {t("gymbro.nutrition.fat", "Fat")}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );

  if (onPress && !onRemove) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <CardContent />
      </TouchableOpacity>
    );
  }

  return <CardContent />;
};
