import React, { useRef, forwardRef, useImperativeHandle } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Icon } from "../../ui/Icon";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { useThemeColors } from "@/contexts/ThemeContext";
import { BottomSheetInputProvider } from "../../shared";
import type { SelectFieldProps } from "../../../lib/types/workout";

export interface SelectFieldRef {
  open: () => void;
  close: () => void;
}

export const SelectField = forwardRef<SelectFieldRef, SelectFieldProps>(
  (
    {
      label,
      value,
      onChange,
      options,
      placeholder = "Select an option",
      error,
      required = false,
      disabled = false,
    },
    ref,
  ) => {
    const colors = useThemeColors();
    const bottomSheetRef = useRef<BottomSheetModal>(null);

    useImperativeHandle(ref, () => ({
      open: () => {
        bottomSheetRef.current?.present();
      },
      close: () => bottomSheetRef.current?.dismiss(),
    }));

    const selectedOption = options.find((option) => option.value === value);

    const handleSelect = (optionValue: string) => {
      onChange(optionValue);
      bottomSheetRef.current?.dismiss();
    };

    const renderBackdrop = (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
      />
    );

    return (
      <>
        <View className="mb-4">
          <View className="mb-2 flex-row items-center">
            <Text
              className="text-base font-semibold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              {label}
              {required && (
                <Text style={{ color: colors.fitnessBuddy.destructive }}>
                  {" "}
                  *
                </Text>
              )}
            </Text>
          </View>

          <TouchableOpacity
            className="rounded-xl p-4"
            style={{
              backgroundColor: disabled
                ? colors.fitnessBuddy.muted
                : colors.fitnessBuddy.card,
              opacity: disabled ? 0.6 : 1,
            }}
            onPress={() => !disabled && bottomSheetRef.current?.present()}
            disabled={disabled}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center justify-between">
              <Text
                className="text-base"
                style={{
                  color: selectedOption
                    ? colors.fitnessBuddy.foreground
                    : colors.fitnessBuddy.mutedForeground,
                }}
              >
                {selectedOption?.label || placeholder}
              </Text>
              <Icon name="chevron-down"
                size={20}
                color={colors.fitnessBuddy.mutedForeground}
              />
            </View>
          </TouchableOpacity>

          {error && (
            <Text
              className="mt-1 text-sm"
              style={{ color: colors.fitnessBuddy.destructive }}
            >
              {error}
            </Text>
          )}
        </View>

        <BottomSheetModal
          ref={bottomSheetRef}
          index={0}
          snapPoints={["60%"]}
          enablePanDownToClose
          enableDynamicSizing={false}
          keyboardBehavior="interactive"
          keyboardBlurBehavior="restore"
          android_keyboardInputMode="adjustResize"
          backdropComponent={renderBackdrop}
          backgroundStyle={{ backgroundColor: colors.fitnessBuddy.background }}
          handleIndicatorStyle={{ backgroundColor: colors.fitnessBuddy.border }}
        >
          <BottomSheetInputProvider>
            <BottomSheetScrollView
              contentContainerStyle={{
                padding: 16,
                rowGap: 8,
                paddingBottom: 100,
              }}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
            >
              <View className="mb-4">
                <Text
                  className="text-lg font-semibold"
                  style={{ color: colors.fitnessBuddy.foreground }}
                >
                  {label}
                </Text>
              </View>

              {options.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  className="mb-2 rounded-xl p-4"
                  style={{
                    backgroundColor:
                      value === option.value
                        ? colors.fitnessBuddy.primary + "20"
                        : colors.fitnessBuddy.card,
                    borderWidth: value === option.value ? 1 : 0,
                    borderColor:
                      value === option.value
                        ? colors.fitnessBuddy.primary
                        : "transparent",
                  }}
                  onPress={() => handleSelect(option.value)}
                  activeOpacity={0.7}
                >
                  <View className="flex-row items-center justify-between">
                    <Text
                      className="text-base font-medium"
                      style={{
                        color:
                          value === option.value
                            ? colors.fitnessBuddy.primary
                            : colors.fitnessBuddy.foreground,
                      }}
                    >
                      {option.label}
                    </Text>
                    {value === option.value && (
                      <View
                        className="rounded-full p-1"
                        style={{ backgroundColor: colors.fitnessBuddy.primary }}
                      >
                        <Icon name="checkmark"
                          size={16}
                          color={colors.fitnessBuddy.primaryForeground}
                        />
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </BottomSheetScrollView>
          </BottomSheetInputProvider>
        </BottomSheetModal>
      </>
    );
  },
);
