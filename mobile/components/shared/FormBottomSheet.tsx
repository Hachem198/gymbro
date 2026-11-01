import { Icon, type LucideIconName } from "../ui/Icon";
import type BottomSheet from "@gorhom/bottom-sheet";
import { useThemeColors } from "@/contexts/ThemeContext";
import React, { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import { ExpandableBottomSheet } from "./ExpandableBottomSheet";

type FormViewMode = "menu" | "form";

interface FormBottomSheetProps<TFormData = unknown> {
  /** Reference to the bottom sheet for external control */
  bottomSheetRef: React.RefObject<BottomSheet | null> | null;
  /** Title for the menu view */
  menuTitle: string;
  /** Subtitle for the menu view */
  menuSubtitle: string;
  /** Title for the form view */
  formTitle: string;
  /** Menu options to display */
  menuOptions: MenuOption[];
  /** Form component to render when in form mode */
  formComponent?: React.ReactNode;
  /** Whether the form is currently loading/submitting */
  isLoading?: boolean;
  /** Callback when form is submitted */
  onFormSubmit?: (data: TFormData) => Promise<void> | void;
  /** Callback when form is cancelled */
  onFormCancel?: () => void;
  /** Callback when bottom sheet is closed */
  onClose?: () => void;
  /** Custom snap points for menu and form views */
  snapPoints?: {
    menu: string[];
    form: string[];
  };
}

interface MenuOption {
  /** Icon name (Lucide) */
  icon: LucideIconName;
  /** Option title */
  title: string;
  /** Option description */
  description: string;
  /** Callback when option is pressed */
  onPress?: () => void;
  /** Whether this option should switch to form view */
  switchesToForm?: boolean;
}

interface MenuOptionItemProps {
  option: MenuOption;
  onPress?: () => void;
}

/**
 * Internal component for rendering menu options
 */
const MenuOptionItem: React.FC<MenuOptionItemProps> = ({ option, onPress }) => {
  const colors = useThemeColors();

  const handlePress = useCallback(() => {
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

/**
 * A reusable form bottom sheet component that provides a consistent
 * interface for forms with menu options and form views.
 *
 * Features:
 * - Automatic view switching between menu and form
 * - Internationalization support
 * - Consistent theming
 * - Loading state management
 * - Accessibility support
 * - Customizable snap points
 *
 * @example
 * ```tsx
 * const MyFormSheet = () => {
 *   const bottomSheetRef = useRef<BottomSheet>(null);
 *
 *   const menuOptions = [
 *     {
 *       icon: "create-outline",
 *       title: "Manual Entry",
 *       description: "Enter details manually",
 *       switchesToForm: true,
 *     },
 *   ];
 *
 *   return (
 *     <FormBottomSheet
 *       bottomSheetRef={bottomSheetRef}
 *       menuTitle="Add Record"
 *       menuSubtitle="Choose how to add"
 *       formTitle="Manual Entry"
 *       menuOptions={menuOptions}
 *       formComponent={<MyForm />}
 *     />
 *   );
 * };
 * ```
 */
export const FormBottomSheet = <TFormData = unknown,>({
  bottomSheetRef,
  menuTitle,
  menuSubtitle,
  formTitle,
  menuOptions,
  formComponent,
  onFormCancel,
  onClose,
  snapPoints = {
    menu: ["70%"],
    form: ["95%"],
  },
}: FormBottomSheetProps<TFormData>) => {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const [currentView, setCurrentView] = useState<FormViewMode>("menu");

  const currentSnapPoints =
    currentView === "form" ? snapPoints.form : snapPoints.menu;

  const handleOptionPress = useCallback((option: MenuOption) => {
    if (option.switchesToForm) {
      setCurrentView("form");
    }
  }, []);

  const handleFormCancel = useCallback(() => {
    setCurrentView("menu");
    onFormCancel?.();
  }, [onFormCancel]);

  const handleClose = useCallback(() => {
    setCurrentView("menu");
    onClose?.();
  }, [onClose]);

  const renderMenuView = () => (
    <View className="flex-1 px-6 pt-4">
      <View className="mb-6">
        <Text
          className="mb-2 text-xl font-bold"
          style={{ color: colors.budgetBuddy.foreground }}
        >
          {menuTitle}
        </Text>
        <Text
          className="text-base"
          style={{ color: colors.budgetBuddy.mutedForeground }}
        >
          {menuSubtitle}
        </Text>
      </View>

      <View className="flex-1">
        {menuOptions.map((option, index) => (
          <MenuOptionItem
            key={`${option.title}-${index}`}
            option={option}
            onPress={() => handleOptionPress(option)}
          />
        ))}
      </View>
    </View>
  );

  const renderFormView = () => (
    <View className="flex-1">
      <View
        className="border-b px-6 pb-2 pt-4"
        style={{ borderBottomColor: colors.budgetBuddy.border }}
      >
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={handleFormCancel}
            className="flex-row items-center"
            activeOpacity={0.7}
            accessible
            accessibilityRole="button"
            accessibilityLabel={t("common.back", "Back")}
          >
            <Icon name="chevron-back"
              size={24}
              color={colors.budgetBuddy.foreground}
            />
            <Text
              className="ml-1 text-base font-medium"
              style={{ color: colors.budgetBuddy.foreground }}
            >
              {t("common.back", "Back")}
            </Text>
          </TouchableOpacity>
          <Text
            className="text-lg font-bold"
            style={{ color: colors.budgetBuddy.foreground }}
          >
            {formTitle}
          </Text>
          <TouchableOpacity
            onPress={handleFormCancel}
            className="flex-row items-center"
            activeOpacity={0.7}
            accessible
            accessibilityRole="button"
            accessibilityLabel={t("common.back", "Back")}
          >
            <Text
              className="ml-1 text-base font-medium"
              style={{ color: colors.budgetBuddy.foreground }}
            >
              {t("common.save", "Back")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {formComponent}
    </View>
  );

  return (
    <ExpandableBottomSheet
      bottomSheetRef={bottomSheetRef}
      snapPoints={currentSnapPoints}
      autoExpand={currentView === "form"}
      onClose={handleClose}
    >
      {currentView === "menu" ? renderMenuView() : renderFormView()}
    </ExpandableBottomSheet>
  );
};

export default FormBottomSheet;
export type { FormBottomSheetProps, FormViewMode, MenuOption };
