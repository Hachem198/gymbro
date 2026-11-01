import React, { useEffect, useMemo, useRef } from "react";
import { Text, TouchableOpacity, ScrollView } from "react-native";
import { HorizontalScrollableView } from "@/components/ui/HorizontalScrollableView";
import { useThemeColors } from "@/contexts/ThemeContext";

interface DaySelectorProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
}

// Helper: start/end of day in UTC
function getDayBounds(d: Date): { start: number; end: number } {
  const start = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()),
  ).getTime();
  const end = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1),
  ).getTime();
  return { start, end };
}

// Helper: check if two dates are the same day
function isSameDay(date1: Date, date2: Date): boolean {
  return getDayBounds(date1).start === getDayBounds(date2).start;
}

// Helper: format date for display
function formatDateForDisplay(date: Date) {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (isSameDay(date, today)) {
    return { label: "TODAY", num: date.getDate() };
  } else if (isSameDay(date, yesterday)) {
    return { label: "YEST", num: date.getDate() };
  } else if (isSameDay(date, tomorrow)) {
    return { label: "TOM", num: date.getDate() };
  } else {
    return {
      label: date
        .toLocaleDateString("en-US", { weekday: "short" })
        .toUpperCase(),
      num: date.getDate(),
    };
  }
}

export const DaySelector: React.FC<DaySelectorProps> = ({
  selectedDate,
  onDateSelect,
}) => {
  const colors = useThemeColors();
  const scrollViewRef = useRef<ScrollView>(null);

  // Generate 30 days before and 30 days after today
  const planDays = useMemo(() => {
    // Create today's date in UTC to avoid timezone issues
    const today = new Date();
    const todayUTC = new Date(
      Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()),
    );

    const days: Date[] = [];

    // Add 30 days before today
    for (let i = 30; i > 0; i--) {
      const date = new Date(todayUTC);
      date.setUTCDate(date.getUTCDate() - i);
      days.push(new Date(date));
    }

    // Add today
    days.push(new Date(todayUTC));

    // Add 30 days after today
    for (let i = 1; i <= 30; i++) {
      const date = new Date(todayUTC);
      date.setUTCDate(date.getUTCDate() + i);
      days.push(new Date(date));
    }

    return days;
  }, []);

  // Auto-scroll to selected date
  useEffect(() => {
    const selectedIndex = planDays.findIndex((date) =>
      isSameDay(date, selectedDate),
    );
    if (selectedIndex !== -1 && scrollViewRef.current) {
      // Calculate scroll position (item width + gap)
      const itemWidth = 56 + 8; // width + gap
      const scrollPosition = selectedIndex * itemWidth - 16; // 16 is padding

      scrollViewRef.current.scrollTo({
        x: Math.max(0, scrollPosition),
        animated: true,
      });
    }
  }, [selectedDate, planDays]);

  return (
    <HorizontalScrollableView
      ref={scrollViewRef}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 16,
        gap: 8,
        alignItems: "center",
      }}
      className="mb-4 mt-2"
      style={{ maxHeight: 72 }}
      decelerationRate="fast"
      snapToInterval={64} // 56 + 8 gap
      snapToAlignment="start"
    >
      {planDays.map((date) => {
        const isSelected = isSameDay(date, selectedDate);
        const isToday = isSameDay(date, new Date());
        const { label, num } = formatDateForDisplay(date);

        return (
          <TouchableOpacity
            key={`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`}
            className="items-center rounded-2xl"
            style={{
              width: 56,
              height: 64,
              paddingHorizontal: 8,
              paddingVertical: 8,
              backgroundColor: isSelected
                ? colors.fitnessBuddy.primary
                : isToday
                  ? colors.fitnessBuddy.card
                  : colors.fitnessBuddy.card,
              borderWidth: isToday ? 2 : 1,
              borderColor: isToday
                ? colors.fitnessBuddy.primary
                : isSelected
                  ? colors.fitnessBuddy.primary
                  : colors.fitnessBuddy.border,
              opacity: isSelected ? 1 : 0.8,
            }}
            onPress={() => {
              // Ensure the selected date is normalized to start of day in UTC
              const normalizedDate = new Date(date);
              normalizedDate.setUTCHours(0, 0, 0, 0);
              onDateSelect(normalizedDate);
            }}
            activeOpacity={0.7}
          >
            <Text
              className="text-[9px] font-bold"
              style={{
                color: isSelected
                  ? colors.fitnessBuddy.foreground
                  : isToday
                    ? colors.fitnessBuddy.primary
                    : colors.fitnessBuddy.mutedForeground,
              }}
            >
              {label}
            </Text>
            <Text
              className="text-base font-bold"
              style={{
                color: isSelected
                  ? colors.fitnessBuddy.foreground
                  : isToday
                    ? colors.fitnessBuddy.primary
                    : colors.fitnessBuddy.foreground,
              }}
            >
              {num}
            </Text>
          </TouchableOpacity>
        );
      })}
    </HorizontalScrollableView>
  );
};
