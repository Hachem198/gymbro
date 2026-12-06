import React, { useEffect, useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import type { ScheduledWorkoutDetail } from "@gymbro/models";
import { useThemeColors } from "@/contexts/ThemeContext";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { api } from "../../../lib/api";
import { useObjectivesStore } from "../../../lib/objectives-store";

type Row = { reps: string; weight: string };

function toNumber(text: string): number {
  return Number(text.replace(",", ".").trim());
}

export function ExerciseLogCard({
  planWorkoutId,
  exerciseId,
  plannedSets,
  plannedReps,
}: {
  planWorkoutId: string;
  exerciseId: string;
  plannedSets?: number;
  plannedReps?: number[];
}) {
  const colors = useThemeColors();
  const [rows, setRows] = useState<Row[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const count = plannedSets ?? plannedReps?.length ?? 3;
    const planned: Row[] = Array.from({ length: count }, (_, index) => ({
      reps: plannedReps?.[index] != null ? String(plannedReps[index]) : "",
      weight: "",
    }));
    setRows(planned);

    api<ScheduledWorkoutDetail>(`/plan-workouts/${planWorkoutId}`)
      .then((detail) => {
        if (!active) return;
        const item = detail.exercises.find(
          (exercise) => exercise.exerciseId === exerciseId,
        );
        if (!item || item.performedReps.length === 0) return;
        setRows(
          item.performedReps.map((reps, index) => ({
            reps: String(reps),
            weight: String(item.performedWeights[index] ?? 0),
          })),
        );
      })
      .catch((error: unknown) => {
        console.error("Load exercise log failed", error);
      });
    return () => {
      active = false;
    };
  }, [planWorkoutId, exerciseId, plannedSets, plannedReps]);

  function update(index: number, field: keyof Row, value: string) {
    setRows((current) =>
      current.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }

  async function save() {
    const sets = rows.map((row) => ({
      reps: toNumber(row.reps === "" ? "0" : row.reps),
      weightKg: toNumber(row.weight === "" ? "0" : row.weight),
    }));
    if (sets.some((set) => Number.isNaN(set.reps) || Number.isNaN(set.weightKg))) {
      showErrorToast("Entre des nombres valides");
      return;
    }
    setSaving(true);
    try {
      await api(`/plan-workouts/${planWorkoutId}/exercises/${encodeURIComponent(exerciseId)}/log`, {
        method: "PUT",
        body: { sets },
      });
      void useObjectivesStore.getState().load({ silent: true });
      showSuccessToast("Enregistré", "Tes séries ont été sauvegardées.");
    } catch (error) {
      console.error("Save exercise log failed", error);
      showErrorToast(error instanceof Error ? error.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    backgroundColor: colors.gymbro.background,
    color: colors.gymbro.foreground,
  };

  return (
    <View className="rounded-2xl p-4" style={{ backgroundColor: colors.gymbro.card }}>
      <Text
        className="mb-3 text-sm font-semibold"
        style={{ color: colors.gymbro.foreground }}
      >
        Ce que j'ai fait
      </Text>

      {rows.map((row, index) => (
        <View key={index} className="mb-2 flex-row items-center gap-2">
          <Text
            className="w-14 text-xs"
            style={{ color: colors.gymbro.mutedForeground }}
          >
            Série {index + 1}
          </Text>
          <TextInput
            className="flex-1 rounded-xl px-3 py-2 text-base"
            style={inputStyle}
            placeholder="Reps"
            placeholderTextColor={colors.gymbro.mutedForeground}
            keyboardType="number-pad"
            value={row.reps}
            onChangeText={(text) => update(index, "reps", text)}
          />
          <TextInput
            className="flex-1 rounded-xl px-3 py-2 text-base"
            style={inputStyle}
            placeholder="kg"
            placeholderTextColor={colors.gymbro.mutedForeground}
            keyboardType="decimal-pad"
            value={row.weight}
            onChangeText={(text) => update(index, "weight", text)}
          />
        </View>
      ))}

      <TouchableOpacity
        className="mt-2 items-center rounded-full px-4 py-3"
        style={{ backgroundColor: colors.gymbro.primary, opacity: saving ? 0.6 : 1 }}
        onPress={save}
        disabled={saving}
        activeOpacity={0.85}
      >
        <Text
          className="text-base font-semibold"
          style={{ color: colors.gymbro.primaryForeground }}
        >
          {saving ? "Enregistrement..." : "Enregistrer mes séries"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}