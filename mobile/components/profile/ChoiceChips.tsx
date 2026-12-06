import { useThemeColors } from "@/contexts/ThemeContext";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export type ChoiceOption<T extends string> = { value: T; label: string };

export function ChoiceChips<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  options: ChoiceOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <View className="mb-5">
      <Text
        className="mb-2 text-base font-semibold"
        style={{ color: colors.gymbro.foreground }}
      >
        {label}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <TouchableOpacity
              key={option.value}
              className="rounded-2xl px-4 py-3"
              style={{
                backgroundColor: selected
                  ? colors.gymbro.primary + "20"
                  : colors.gymbro.card,
                borderWidth: 1,
                borderColor: selected ? colors.gymbro.primary : "transparent",
                opacity: disabled ? 0.6 : 1,
              }}
              onPress={() => onChange(option.value)}
              disabled={disabled}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text
                className="text-sm font-medium"
                style={{
                  color: selected
                    ? colors.gymbro.primary
                    : colors.gymbro.foreground,
                }}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
