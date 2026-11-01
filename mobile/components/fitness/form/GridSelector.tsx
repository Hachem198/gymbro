import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Icon, type LucideIconName } from "../../ui/Icon";
import { useThemeColors } from "@/contexts/ThemeContext";

interface SelectorOption {
  id: string;
  label: string;
  icon: string;
}

interface GridSelectorProps {
  label?: string;
  options: SelectorOption[];
  selectedValue: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  columns?: number;
}

export const GridSelector: React.FC<GridSelectorProps> = ({
  label,
  options,
  selectedValue,
  onValueChange,
  disabled = false,
  columns = 3,
}) => {
  const colors = useThemeColors();

  const getColumnClass = () => {
    switch (columns) {
      case 2:
        return "min-w-[45%]";
      case 3:
        return "min-w-[30%]";
      case 4:
        return "min-w-[22%]";
      default:
        return "min-w-[30%]";
    }
  };

  return (
    <View className="mb-6 px-1">
      {label && (
        <Text
          className="mb-4 text-base font-semibold"
          style={{ color: colors.fitnessBuddy.foreground }}
        >
          {label}
        </Text>
      )}

      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => (
          <TouchableOpacity
            key={option.id}
            className={`${getColumnClass()} flex-1 rounded-2xl p-3`}
            style={{
              backgroundColor:
                selectedValue === option.id
                  ? colors.fitnessBuddy.primary + "20"
                  : colors.fitnessBuddy.card,
              outlineWidth: selectedValue === option.id ? 1 : 0,
              outlineColor:
                selectedValue === option.id
                  ? colors.fitnessBuddy.primary
                  : "transparent",
              opacity: disabled ? 0.6 : 1,
            }}
            onPress={() => !disabled && onValueChange(option.id)}
            disabled={disabled}
            activeOpacity={0.7}
          >
            <View className="items-center">
              <Icon name={option.icon}
                size={20}
                color={
                  selectedValue === option.id
                    ? colors.fitnessBuddy.primary
                    : colors.fitnessBuddy.mutedForeground
                }
              />
              <Text
                className="mt-1 text-center text-xs font-medium"
                style={{
                  color:
                    selectedValue === option.id
                      ? colors.fitnessBuddy.primary
                      : colors.fitnessBuddy.foreground,
                }}
              >
                {option.label}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};
