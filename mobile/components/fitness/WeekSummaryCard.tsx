import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import type { WeekSummary } from "@gymbro/models";
import { useThemeColors } from "@/contexts/ThemeContext";
import { api } from "../../lib/api";

export function WeekSummaryCard() {
  const colors = useThemeColors();
  const [summary, setSummary] = useState<WeekSummary | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    api<WeekSummary>("/plan-workouts/week-summary")
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((error: unknown) => {
        console.error("Week summary failed", error);
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (failed || !summary) return null;

  const items = [
    { label: "Faites", value: summary.done, color: colors.gymbro.primary },
    { label: "Manquées", value: summary.missed, color: "#ef4444" },
    { label: "À venir", value: summary.upcoming, color: colors.gymbro.mutedForeground },
  ];

  return (
    <View
      className="mb-6 rounded-2xl p-4"
      style={{ backgroundColor: colors.gymbro.card }}
    >
      <Text
        className="mb-1 text-xl font-semibold"
        style={{ color: colors.gymbro.foreground }}
      >
        Ma semaine
      </Text>
      <Text className="mb-3" style={{ color: colors.gymbro.mutedForeground }}>
        {summary.done} séance{summary.done > 1 ? "s" : ""} faite
        {summary.done > 1 ? "s" : ""} sur {summary.planned} · {summary.percent} %
      </Text>

      <View
        className="mb-4 h-3 overflow-hidden rounded-full"
        style={{ backgroundColor: colors.gymbro.background }}
      >
        <View
          className="h-3 rounded-full"
          style={{
            width: `${summary.percent}%`,
            backgroundColor: colors.gymbro.primary,
          }}
        />
      </View>

      <View className="flex-row justify-between">
        {items.map((item) => (
          <View key={item.label} className="items-center">
            <Text className="text-2xl font-bold" style={{ color: item.color }}>
              {item.value}
            </Text>
            <Text style={{ color: colors.gymbro.mutedForeground }}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}