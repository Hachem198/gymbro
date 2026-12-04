import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Calendar from "lucide-react-native/dist/esm/icons/calendar";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import {
  DatePickerBottomSheet,
  type DatePickerBottomSheetRef,
} from "@/components/ui/DatePickerBottomSheet";
import {
  formatDateWithLocale,
  type DateFormat,
} from "@/utils/dateUtils";
import { useStoredValue } from "@/hooks/useStoredValue";

export type PeriodType = "daily" | "weekly" | "monthly";

interface PeriodSelectorProps {
  selectedPeriod: PeriodType;
  selectedDate: Date;
  onPeriodChange: (period: PeriodType) => void;
  onDateChange: (date: Date) => void;
}

export const PeriodSelector: React.FC<PeriodSelectorProps> = ({
  selectedPeriod,
  selectedDate,
  onPeriodChange,
  onDateChange,
}) => {
  const colors = useThemeColors();
  const { t, i18n } = useTranslation();
  const datePickerRef = React.useRef<DatePickerBottomSheetRef>(null);

  const { value: dateFormat } = useStoredValue<DateFormat>(
    "dateFormat",
    "default",
  );

  const periods: { key: PeriodType; label: string }[] = [
    { key: "daily", label: t("gymbro.stats.period.daily", "Daily") },
    {
      key: "weekly",
      label: t("gymbro.stats.period.weekly", "Weekly"),
    },
    {
      key: "monthly",
      label: t("gymbro.stats.period.monthly", "Monthly"),
    },
  ];

  const getFormattedDateRange = () => {
    const date = new Date(selectedDate);

    switch (selectedPeriod) {
      case "daily":
        return formatDateWithLocale(date, dateFormat);

      case "weekly": {
        const dayOfWeek = date.getDay();
        const startOfWeek = new Date(date);
        startOfWeek.setDate(date.getDate() - dayOfWeek);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);

        return `${formatDateWithLocale(startOfWeek, dateFormat)} - ${formatDateWithLocale(endOfWeek, dateFormat)}`;
      }

      case "monthly": {
        const locale = i18n.language || "en";
        const label = date.toLocaleDateString(locale, {
          month: "long",
          year: "numeric",
        });
        console.log("Stats period month", { locale, label });
        return label;
      }

      default:
        return formatDateWithLocale(date, dateFormat);
    }
  };

  const handleDatePress = () => {
    datePickerRef.current?.open({
      value: selectedDate,
      mode: "date",
    });
  };

  const handleDateApply = (date: Date) => {
    onDateChange(date);
  };

  return (
    <View className="mb-4">
      {/* Period Type Selector */}
      <View
        className="mb-3 flex-row rounded-2xl p-1"
        style={{
          backgroundColor: colors.gymbro.card,
        }}
      >
        {periods.map((period) => (
          <TouchableOpacity
            key={period.key}
            className="flex-1 items-center justify-center rounded-xl px-4 py-2.5"
            style={{
              backgroundColor:
                selectedPeriod === period.key
                  ? colors.gymbro.primary
                  : "transparent",
            }}
            onPress={() => onPeriodChange(period.key)}
          >
            <Text
              className="text-sm font-semibold"
              style={{
                color:
                  selectedPeriod === period.key
                    ? colors.gymbro.foreground
                    : colors.gymbro.mutedForeground,
              }}
            >
              {period.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Date Display */}
      <TouchableOpacity
        className="flex-row items-center justify-center rounded-2xl px-4 py-3"
        style={{
          backgroundColor: colors.gymbro.card,
        }}
        onPress={handleDatePress}
      >
        <Calendar size={18} color={colors.gymbro.primary} />
        <Text
          className="ml-2 text-base font-medium"
          style={{ color: colors.gymbro.foreground }}
        >
          {getFormattedDateRange()}
        </Text>
      </TouchableOpacity>

      {/* Date Picker Bottom Sheet */}
      <DatePickerBottomSheet
        ref={datePickerRef}
        title={t("gymbro.stats.selectDate", "Select Date")}
        mode="date"
        value={selectedDate}
        maximumDate={new Date()}
        onApply={handleDateApply}
        cancelLabel={t("common.cancel", "Cancel")}
        applyLabel={t("common.apply", "Apply")}
      />
    </View>
  );
};
