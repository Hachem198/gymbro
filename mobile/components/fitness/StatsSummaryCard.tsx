import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import type { Stats } from "@gymbro/models";
import { useThemeColors } from "@/contexts/ThemeContext";
import { api } from "../../lib/api";

function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes}`;
}

function formatVolume(kg: number): string {
  return kg >= 1000 ? `${(kg / 1000).toFixed(1)} t` : `${kg} kg`;
}

export function StatsSummaryCard() {
  const colors = useThemeColors();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    let active = true;
    api<Stats>("/plan-workouts/stats")
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((error: unknown) => {
        console.error("Stats failed", error);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!stats) return null;

  const tiles = [
    { label: "Séances faites", value: String(stats.completed) },
    { label: "Taux de réussite", value: `${stats.completionRate} %` },
    { label: "Temps total", value: formatMinutes(stats.totalMinutes) },
    { label: "Volume soulevé", value: formatVolume(stats.totalVolumeKg) },
  ];

  return (
    <View
      className="mb-6 rounded-2xl p-4"
      style={{ backgroundColor: colors.gymbro.card }}
    >
      <Text
        className="mb-3 text-xl font-semibold"
        style={{ color: colors.gymbro.foreground }}
      >
        Mes statistiques
      </Text>
      <View className="flex-row flex-wrap gap-3">
        {tiles.map((tile) => (
          <View
            key={tile.label}
            className="items-center rounded-xl px-3 py-3"
            style={{
              width: "47%",
              backgroundColor: colors.gymbro.background,
            }}
          >
            <Text
              className="text-2xl font-bold"
              style={{ color: colors.gymbro.foreground }}
            >
              {tile.value}
            </Text>
            <Text
              className="text-center text-xs"
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {tile.label}
            </Text>
          </View>
        ))}
      </View>
      {stats.missed > 0 && (
        <Text className="mt-3 text-xs" style={{ color: colors.gymbro.mutedForeground }}>
          {stats.missed} séance{stats.missed > 1 ? "s" : ""} manquée
          {stats.missed > 1 ? "s" : ""} · {stats.upcoming} à venir
        </Text>
      )}
    </View>
  );
}