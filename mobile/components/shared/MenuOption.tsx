import { TouchableOpacity, View, Text } from "react-native";

import { useThemeColors } from "../../contexts/ThemeContext";
import { useCallback } from "react";
import type { MenuOption } from "./FormBottomSheet";
import { Icon } from "../ui/Icon";
import { triggerHapticSoft } from "../../utils/haptics";

export interface MenuOptionItemProps {
  option: MenuOption;
  onPress?: () => void;
}

/**
 * Internal component for rendering menu options
 */
export const MenuOptionItem: React.FC<MenuOptionItemProps> = ({
  option,
  onPress,
}) => {
  const colors = useThemeColors();

  const handlePress = useCallback(() => {
    triggerHapticSoft();
    option.onPress?.();
    onPress?.();
  }, [option, onPress]);

  return (
    <TouchableOpacity
      className="mb-3 flex-row items-center p-4"
      onPress={handlePress}
      activeOpacity={0.7}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`${option.title}: ${option.description}`}
    >
      <View
        className="mr-4 h-12 w-12 items-center justify-center rounded-full"
        style={{ backgroundColor: colors.budgetBuddy.muted }}
      >
        <Icon name={option.icon}
          size={24}
          color={colors.budgetBuddy.primary}
        />
      </View>
      <View className="flex-1">
        <Text
          className="mb-1 text-base font-semibold"
          style={{ color: colors.budgetBuddy.foreground }}
        >
          {option.title}
        </Text>
        <Text
          className="text-sm"
          style={{ color: colors.budgetBuddy.mutedForeground }}
        >
          {option.description}
        </Text>
      </View>
    </TouchableOpacity>
  );
};
