import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Icon } from "../../ui/Icon";
import { useThemeColors } from "@/contexts/ThemeContext";

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  children,
  defaultExpanded = false,
}) => {
  const colors = useThemeColors();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <View className="mb-6">
      <TouchableOpacity
        className="flex-row items-center justify-between rounded-xl p-4"
        style={{ backgroundColor: colors.fitnessBuddy.card }}
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
      >
        <Text
          className="text-base font-semibold"
          style={{ color: colors.fitnessBuddy.foreground }}
        >
          {title}
        </Text>
        <Icon name={isExpanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={colors.fitnessBuddy.mutedForeground}
        />
      </TouchableOpacity>

      {isExpanded && <View className="mt-4">{children}</View>}
    </View>
  );
};
