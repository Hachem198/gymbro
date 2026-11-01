import React from "react";
import { View, Text } from "react-native";
import { Icon } from "../../ui/Icon";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import { KeyboardAwareInput } from "../../shared";

interface InlineFieldsProps {
  stepsValue: string;
  onStepsChange: (value: string) => void;
  caloriesValue: string;
  onCaloriesChange: (value: string) => void;
  disabled?: boolean;
}

export const InlineFields: React.FC<InlineFieldsProps> = ({
  stepsValue,
  onStepsChange,
  caloriesValue,
  onCaloriesChange,
  disabled = false,
}) => {
  const colors = useThemeColors();
  const { t } = useTranslation();

  return (
    <View className="mb-6">
      <View className="flex-row gap-4">
        {/* Steps Field */}
        <View className="flex-1">
          <Text
            className="mb-2 text-base font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.workoutForm.steps", "Steps")}
          </Text>
          <View className="relative">
            <KeyboardAwareInput
              className="rounded-xl p-4 text-base"
              style={{
                backgroundColor: disabled
                  ? colors.fitnessBuddy.muted
                  : colors.fitnessBuddy.card,
                color: colors.fitnessBuddy.foreground,
                opacity: disabled ? 0.6 : 1,
                paddingLeft: 48,
              }}
              placeholder="Auto"
              placeholderTextColor={colors.fitnessBuddy.mutedForeground}
              value={stepsValue}
              onChangeText={onStepsChange}
              editable={!disabled}
              keyboardType="numeric"
            />
            <View className="absolute left-4 top-4">
              <Icon name="footsteps-outline"
                size={20}
                color={colors.fitnessBuddy.mutedForeground}
              />
            </View>
          </View>
        </View>

        {/* Calories Field */}
        <View className="flex-1">
          <Text
            className="mb-2 text-base font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.workoutForm.calories", "Calories")}
          </Text>
          <View className="relative">
            <KeyboardAwareInput
              className="rounded-xl p-4 text-base"
              style={{
                backgroundColor: disabled
                  ? colors.fitnessBuddy.muted
                  : colors.fitnessBuddy.card,
                color: colors.fitnessBuddy.foreground,
                opacity: disabled ? 0.6 : 1,
                paddingLeft: 48,
              }}
              placeholder="Auto"
              placeholderTextColor={colors.fitnessBuddy.mutedForeground}
              value={caloriesValue}
              onChangeText={onCaloriesChange}
              editable={!disabled}
              keyboardType="numeric"
            />
            <View className="absolute left-4 top-4">
              <Icon name="flame-outline"
                size={20}
                color={colors.fitnessBuddy.mutedForeground}
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};
