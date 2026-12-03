import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import type { Streak } from "@gymbro/models";
import Flame from "lucide-react-native/dist/esm/icons/flame";
import { useThemeColors } from "@/contexts/ThemeContext";
import { api } from "../../lib/api";

export function StreakCard() {
  const colors = useThemeColors();
  const [streak, setStreak] = useState<Streak | null>(null);

  useEffect(() => {
    let active = true;
    api<Streak>("/plan-workouts/streak")
      .then((data) => {
        if (active) setStreak(data);
      })
      .catch((error: unknown) => {
        console.error("Streak failed", error);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!streak) return null;

  return (
    <View
      className="mb-6 flex-row items-center rounded-2xl p-4"
      style={{ backgroundColor: colors.gymbro.card }}
    >
      <View
        className="mr-4 h-14 w-14 items-center justify-center rounded-full"
        style={{ backgroundColor: colors.gymbro.primary + "20" }}
      >
        <Flame size={28} color={colors.gymbro.primary} />
      </View>
      <View className="flex-1">
        <Text
          className="text-xl font-semibold"
          style={{ color: colors.gymbro.foreground }}
        >
          {streak.current} séance{streak.current > 1 ? "s" : ""} d'affilée
        </Text>
        <Text style={{ color: colors.gymbro.mutedForeground }}>
          Ta meilleure série : {streak.best}
        </Text>
      </View>
    </View>
  );
}