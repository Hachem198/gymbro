import { Icon } from "../ui/Icon";
import type BottomSheet from "@gorhom/bottom-sheet";
import { useThemeColors } from "@/contexts/ThemeContext";
import React, { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import ExpandableBottomSheet from "../shared/ExpandableBottomSheet";
import { type MenuOption } from "../shared/FormBottomSheet";
import { MenuOptionItem } from "../shared/MenuOption";
import { WorkoutForm } from "./WorkoutForm";
import { WorkoutConfirmationModal } from "./WorkoutConfirmationModal";
import { useWorkoutForm } from "../../hooks/useWorkoutForm";
import type { WorkoutFormData } from "../../lib/types/workout";

interface AddWorkoutBottomSheetProps {
  bottomSheetRef: React.RefObject<BottomSheet | null> | null;
  onManualPress?: () => void;
  defaultToManual?: boolean;
  onClose?: () => void;
  fromCompletedExercise?: boolean;
}

const snapPoints = {
  menu: ["60%"],
  manual: ["100%"],
  loading: ["100%"],
  review: ["90%"],
};

export const AddWorkoutBottomSheet: React.FC<AddWorkoutBottomSheetProps> = ({
  bottomSheetRef,
  onManualPress,
  defaultToManual = false,
  onClose,
  fromCompletedExercise = false,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  // Use the business logic hook
  const {
    isSubmitting,
    handleSubmit,
    currentView,
    setCurrentView,
    showConfirmation,
    confirmationData,
    handleConfirmSubmit,
    handleCancelConfirmation,
  } = useWorkoutForm({
    onSuccess: () => {
      setInitialFormData(undefined);
      bottomSheetRef?.current?.close();
    },
    initialView: defaultToManual ? "manual" : "menu",
  });

  const [initialFormData, setInitialFormData] = useState<
    WorkoutFormData | undefined
  >();

  // Handle manual press with callback
  const handleManualPress = useCallback(
    (data?: WorkoutFormData) => {
      setInitialFormData(data);
      onManualPress?.();
      setCurrentView("manual");
    },
    [onManualPress, setCurrentView],
  );

  const menuOptions: MenuOption[] = [
    {
      icon: "create-outline",
      title: t("fitnessBuddy.addWorkout.options.manual.title", "Add Manually"),
      description: t(
        "fitnessBuddy.addWorkout.options.manual.description",
        "Enter workout details manually",
      ),
      onPress: handleManualPress,
      switchesToForm: true,
    },
  ];

  const currentSnapPoints = (() => {
    switch (currentView) {
      case "manual":
        return snapPoints.manual;
      case "loading":
        return snapPoints.loading;
      case "review":
        return snapPoints.review;
      default:
        return snapPoints.menu;
    }
  })();

  const handleOptionPress = useCallback(
    (option: MenuOption) => {
      if (option.switchesToForm) {
        setCurrentView("manual");
      }
    },
    [setCurrentView],
  );

  const handleFormCancel = useCallback(() => {
    setCurrentView("menu");
  }, [setCurrentView]);

  const handleClose = useCallback(() => {
    setCurrentView("menu");
    onClose?.();
  }, [setCurrentView, onClose]);

  const renderMenuView = () => (
    <View className="flex-1 px-6 pt-4">
      <View className="mb-6">
        <Text
          className="mb-2 text-xl font-bold"
          style={{ color: colors.fitnessBuddy.foreground }}
        >
          {t("fitnessBuddy.addWorkout.title", "Add Workout")}
        </Text>
        <Text
          className="text-base"
          style={{ color: colors.fitnessBuddy.mutedForeground }}
        >
          {t(
            "fitnessBuddy.addWorkout.subtitle",
            "Choose how you want to add your workout",
          )}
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
        style={{ borderBottomColor: colors.fitnessBuddy.border }}
      >
        <View className="flex-row items-center gap-8">
          <TouchableOpacity
            onPress={handleFormCancel}
            className="flex-row items-center"
            activeOpacity={0.7}
            accessible
            accessibilityRole="button"
            accessibilityLabel={t("common.back", "Back")}
          >
            <Icon
              name="chevron-back"
              size={24}
              color={colors.fitnessBuddy.foreground}
            />
            <Text
              className="ml-1 text-base font-medium"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {t("common.back", "Back")}
            </Text>
          </TouchableOpacity>
          <Text
            className="text-lg font-bold"
            style={{ color: colors.fitnessBuddy.foreground }}
          >
            {t("fitnessBuddy.addWorkout.title", "Add Workout")}
          </Text>
        </View>
      </View>

      <WorkoutForm
        onSubmit={handleSubmit}
        onCancel={() => {
          bottomSheetRef?.current?.close();
        }}
        isLoading={isSubmitting}
        initialData={initialFormData}
        fromCompletedExercise={fromCompletedExercise}
      />
    </View>
  );

  return (
    <ExpandableBottomSheet
      bottomSheetRef={bottomSheetRef}
      snapPoints={currentSnapPoints}
      autoExpand={currentView === "manual" || currentView === "loading"}
      onClose={handleClose}
      useScrollView
    >
      {currentView === "menu" ? renderMenuView() : null}
      {currentView === "manual" ? renderFormView() : null}

      {/* Confirmation Modal */}
      {confirmationData && (
        <WorkoutConfirmationModal
          visible={showConfirmation}
          originalData={confirmationData.originalData}
          computedData={confirmationData.computedData}
          onConfirm={handleConfirmSubmit}
          onCancel={handleCancelConfirmation}
        />
      )}
    </ExpandableBottomSheet>
  );
};

export default AddWorkoutBottomSheet;
