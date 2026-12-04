import React, { forwardRef, useMemo, useRef, useState } from "react";
import { Platform, Text, TouchableOpacity, View } from "react-native";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { useTranslation } from "react-i18next";
import { useThemeColors } from "../../contexts/ThemeContext";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import DateTimePicker from "@react-native-community/datetimepicker";

export type DatePickerMode = "date" | "time";

export interface DatePickerBottomSheetProps {
  title: string;
  mode?: DatePickerMode;
  value?: Date;
  minimumDate?: Date;
  maximumDate?: Date;
  onApply: (value: Date) => void;
  cancelLabel?: string;
  applyLabel?: string;
}

export interface DatePickerBottomSheetRef {
  open: (
    initial?: Partial<Pick<DatePickerBottomSheetProps, "value" | "mode">>,
  ) => void;
  close: () => void;
}

export const DatePickerBottomSheet = forwardRef<
  DatePickerBottomSheetRef,
  DatePickerBottomSheetProps
>(
  (
    {
      title,
      mode = "date",
      value,
      minimumDate,
      maximumDate,
      onApply,
      cancelLabel,
      applyLabel,
    },
    ref,
  ) => {
    const colors = useThemeColors();
    const { i18n } = useTranslation();
    const bottomSheetRef = useRef<BottomSheetModal>(null);
    const pickerLocale = i18n.language === "fr" ? "fr_FR" : "en_US";
    const snapPoints = useMemo(() => ["60%"], []);

    const [workingValue, setWorkingValue] = useState<Date>(value ?? new Date());
    const [workingMode, setWorkingMode] = useState<DatePickerMode>(mode);
    const [showAndroidPicker, setShowAndroidPicker] = useState(false);

    // Update workingValue when value prop changes
    React.useEffect(() => {
      if (value) {
        setWorkingValue(value);
      }
    }, [value]);

    React.useImperativeHandle(ref, () => ({
      open: (initial) => {
        const nextMode = initial?.mode ?? workingMode;
        console.log("Date picker opened", { locale: pickerLocale, mode: nextMode });
        setWorkingValue(initial?.value || new Date());
        if (initial?.mode) setWorkingMode(initial.mode);
        if (Platform.OS === "android") {
          setShowAndroidPicker(true);
        } else {
          bottomSheetRef.current?.present();
        }
      },
      close: () => {
        setShowAndroidPicker(false);
        bottomSheetRef.current?.dismiss();
      },
    }));

    const handleAndroidDateChange = (event: { type: string }, date?: Date) => {
      const { type } = event;

      // On Android, when user presses Cancel or dismisses the dialog
      if (type === "dismissed") {
        setShowAndroidPicker(false);
        return;
      }

      // On Android, when user presses OK
      if (type === "set" && date) {
        setShowAndroidPicker(false);
        onApply(date);
      }
    };

    // For Android, render the picker directly without bottom sheet
    if (Platform.OS === "android" && showAndroidPicker) {
      return (
        <DateTimePicker
          value={workingValue}
          mode={workingMode}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          display={workingMode === "date" ? "calendar" : "spinner"}
          locale={pickerLocale}
          onChange={handleAndroidDateChange}
        />
      );
    }

    // For iOS, use bottom sheet with inline picker
    return (
      <BottomSheetModal
        ref={bottomSheetRef}
        index={0}
        snapPoints={snapPoints}
        enablePanDownToClose
        enableDynamicSizing={false}
        backdropComponent={(props) => (
          <BottomSheetBackdrop
            {...props}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            pressBehavior="close"
          />
        )}
        backgroundStyle={{ backgroundColor: colors.background }}
        handleIndicatorStyle={{ backgroundColor: colors.border }}
      >
        <BottomSheetScrollView
          contentContainerStyle={{ padding: 16, rowGap: 12 }}
        >
          <Text
            style={{
              color: colors.textPrimary,
              fontSize: 16,
              fontWeight: "700",
            }}
          >
            {title}
          </Text>

          <View>
            <DateTimePicker
              value={workingValue}
              mode={workingMode}
              minimumDate={minimumDate}
              maximumDate={maximumDate}
              display="inline"
              locale={pickerLocale}
              onChange={(_e: unknown, date?: Date) => {
                if (date) setWorkingValue(date);
              }}
            />
          </View>

          <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
            <TouchableOpacity
              onPress={() => bottomSheetRef.current?.dismiss()}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text
                style={{
                  textAlign: "center",
                  color: colors.textSecondary,
                  fontWeight: "600",
                }}
              >
                {cancelLabel ?? "Cancel"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                onApply(workingValue);
                bottomSheetRef.current?.dismiss();
              }}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 10,
                backgroundColor: colors.primary,
              }}
            >
              <Text
                style={{
                  textAlign: "center",
                  color: colors.surface,
                  fontWeight: "700",
                }}
              >
                {applyLabel ?? "Apply"}
              </Text>
            </TouchableOpacity>
          </View>
        </BottomSheetScrollView>
      </BottomSheetModal>
    );
  },
);

export default DatePickerBottomSheet;
