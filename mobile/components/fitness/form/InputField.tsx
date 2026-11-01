import { useThemeColors } from "@/contexts/ThemeContext";
import React from "react";
import { Text, View } from "react-native";
import { KeyboardAwareInput } from "../../shared";
import type { FormFieldProps } from "../../../lib/types/workout";

export const InputField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  disabled = false,
}) => {
  const colors = useThemeColors();

  return (
    <View className="mb-4">
      <View className="mb-2 flex-row items-center">
        <Text
          className="text-base font-semibold"
          style={{ color: colors.fitnessBuddy.foreground }}
        >
          {label}
          {required && (
            <Text style={{ color: colors.fitnessBuddy.destructive }}> *</Text>
          )}
        </Text>
      </View>

      <View className="relative">
        <KeyboardAwareInput
          className="rounded-xl p-4 text-base"
          style={{
            backgroundColor: disabled
              ? colors.fitnessBuddy.muted
              : colors.fitnessBuddy.card,
            color: colors.fitnessBuddy.foreground,
            opacity: disabled ? 0.6 : 1,
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.fitnessBuddy.mutedForeground}
          value={value?.toString() || ""}
          onChangeText={onChange}
          editable={!disabled}
          keyboardType={typeof value === "number" ? "numeric" : "default"}
        />
      </View>

      {error && (
        <Text
          className="mt-1 text-sm"
          style={{ color: colors.fitnessBuddy.destructive }}
        >
          {error}
        </Text>
      )}
    </View>
  );
};
