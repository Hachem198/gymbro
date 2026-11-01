import React from "react";
import { View, Text } from "react-native";
import { Icon } from "../../ui/Icon";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import { KeyboardAwareInput } from "../../shared";

interface DurationDistanceFieldsProps {
  durationValue: number;
  onDurationChange: (value: number) => void;
  distanceValue: number | undefined;
  onDistanceChange: (value: number | undefined) => void;
  disabled?: boolean;
  durationError?: string;
  distanceError?: string;
}

export const DurationDistanceFields: React.FC<DurationDistanceFieldsProps> = ({
  durationValue,
  onDurationChange,
  distanceValue,
  onDistanceChange,
  disabled = false,
  durationError,
  distanceError,
}) => {
  const colors = useThemeColors();
  const { t } = useTranslation();

  return (
    <View className="mb-6">
      <View className="flex-row gap-4">
        {/* Duration Field */}
        <View className="flex-1">
          <Text
            className="mb-2 text-base font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.workoutForm.duration", "Duration (minutes)")}
            <Text style={{ color: colors.fitnessBuddy.destructive }}> *</Text>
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
              placeholder="30"
              placeholderTextColor={colors.fitnessBuddy.mutedForeground}
              value={durationValue?.toString() || ""}
              onChangeText={(text) => onDurationChange(Number(text))}
              editable={!disabled}
              keyboardType="numeric"
            />
            <View className="absolute left-4 top-4">
              <Icon name="time-outline"
                size={20}
                color={colors.fitnessBuddy.mutedForeground}
              />
            </View>
          </View>
          {durationError && (
            <Text
              className="mt-1 text-sm"
              style={{ color: colors.fitnessBuddy.destructive }}
            >
              {durationError}
            </Text>
          )}
        </View>

        {/* Distance Field */}
        <View className="flex-1">
          <Text
            className="mb-2 text-base font-semibold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.workoutForm.distance", "Distance (km)")}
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
              placeholder="5.0"
              placeholderTextColor={colors.fitnessBuddy.mutedForeground}
              value={distanceValue?.toString() || ""}
              onChangeText={(text) =>
                onDistanceChange(text ? Number(text) : undefined)
              }
              editable={!disabled}
              keyboardType="numeric"
            />
            <View className="absolute left-4 top-4">
              <Icon name="map-outline"
                size={20}
                color={colors.fitnessBuddy.mutedForeground}
              />
            </View>
          </View>
          {distanceError && (
            <Text
              className="mt-1 text-sm"
              style={{ color: colors.fitnessBuddy.destructive }}
            >
              {distanceError}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};
