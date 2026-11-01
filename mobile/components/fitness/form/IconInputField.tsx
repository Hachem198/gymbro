import React from "react";
import { View, Text } from "react-native";
import { Icon, type LucideIconName } from "../../ui/Icon";
import { useThemeColors } from "@/contexts/ThemeContext";
import { KeyboardAwareInput } from "../../shared";
import type { FormFieldProps } from "../../../lib/types/workout";

interface IconInputFieldProps extends FormFieldProps {
  icon?: string;
}

export const IconInputField: React.FC<IconInputFieldProps> = ({
  label,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  disabled = false,
  icon,
}) => {
  const colors = useThemeColors();

  return (
    <View className="mb-6">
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
            paddingLeft: icon ? 48 : 16,
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.fitnessBuddy.mutedForeground}
          value={value?.toString() || ""}
          onChangeText={onChange}
          editable={!disabled}
          keyboardType={typeof value === "number" ? "numeric" : "default"}
        />
        {icon && (
          <View className="absolute left-4 top-4">
            <Icon name={icon}
              size={20}
              color={colors.fitnessBuddy.mutedForeground}
            />
          </View>
        )}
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
