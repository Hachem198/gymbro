import React, { useCallback, useEffect, useState } from "react";
import { Alert, Text, TextInput, TouchableOpacity, View } from "react-native";
import type { CustomGoalItem } from "@gymbro/models";
import { useThemeColors } from "@/contexts/ThemeContext";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { api } from "../../lib/api";

const PERIODS = [7, 30, 90] as const;

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function toNumber(text: string): number {
  return Number(text.replace(",", ".").trim());
}

function formatNumber(value: number): string {
  return value.toLocaleString("fr-FR");
}

export function GoalsCard() {
  const colors = useThemeColors();
  const [goals, setGoals] = useState<CustomGoalItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [unit, setUnit] = useState("");
  const [days, setDays] = useState<number>(30);
  const [saving, setSaving] = useState(false);
  const [progressInputs, setProgressInputs] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      setGoals(await api<CustomGoalItem[]>("/goals"));
    } catch (error) {
      console.error("Load goals failed", error);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function createGoal() {
    const targetValue = toNumber(target);
    if (title.trim() === "") {
      showErrorToast("Titre manquant", "Donne un nom à ton objectif.");
      return;
    }
    if (Number.isNaN(targetValue) || targetValue <= 0) {
      showErrorToast("Cible invalide", "Entre un nombre supérieur à 0.");
      return;
    }
    setSaving(true);
    try {
      const today = new Date();
      await api<CustomGoalItem>("/goals", {
        method: "POST",
        body: {
          title: title.trim(),
          unit: unit.trim() === "" ? undefined : unit.trim(),
          targetValue,
          startDate: dateKey(today),
          endDate: dateKey(addDays(today, days)),
        },
      });
      setTitle("");
      setTarget("");
      setUnit("");
      setShowForm(false);
      showSuccessToast("Objectif ajouté");
      await load();
    } catch (error) {
      console.error("Create goal failed", error);
      showErrorToast(error instanceof Error ? error.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  async function updateProgress(goal: CustomGoalItem) {
    const value = toNumber(progressInputs[goal.id] ?? "");
    if (Number.isNaN(value) || value < 0) {
      showErrorToast("Valeur invalide", "Entre un nombre positif.");
      return;
    }
    try {
      const updated = await api<CustomGoalItem>(`/goals/${goal.id}/progress`, {
        method: "PATCH",
        body: { currentValue: value },
      });
      setGoals((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      setProgressInputs((current) => ({ ...current, [goal.id]: "" }));
      if (updated.status === "achieved") {
        showSuccessToast("Objectif atteint !", updated.title);
      }
    } catch (error) {
      console.error("Update goal failed", error);
      showErrorToast(error instanceof Error ? error.message : "Erreur");
    }
  }

  function confirmDelete(goal: CustomGoalItem) {
    Alert.alert("Supprimer cet objectif ?", goal.title, [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          try {
            await api(`/goals/${goal.id}`, { method: "DELETE" });
            setGoals((current) => current.filter((item) => item.id !== goal.id));
          } catch (error) {
            console.error("Delete goal failed", error);
            showErrorToast(error instanceof Error ? error.message : "Erreur");
          }
        },
      },
    ]);
  }

  const inputStyle = {
    backgroundColor: colors.gymbro.background,
    color: colors.gymbro.foreground,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  };

  function statusInfo(status: CustomGoalItem["status"]) {
    if (status === "achieved") return { label: "Atteint", color: colors.success };
    if (status === "expired") return { label: "Expiré", color: colors.warning };
    return { label: "En cours", color: colors.gymbro.primary };
  }

  return (
    <View
      className="mb-6 rounded-2xl p-4"
      style={{ backgroundColor: colors.gymbro.card }}
    >
      <View className="mb-3 flex-row items-center justify-between">
        <Text
          className="text-xl font-semibold"
          style={{ color: colors.gymbro.foreground }}
        >
          Mes objectifs
        </Text>
        <TouchableOpacity
          onPress={() => setShowForm((value) => !value)}
          activeOpacity={0.8}
          className="rounded-full px-3 py-2"
          style={{ backgroundColor: colors.gymbro.primary }}
        >
          <Text
            className="text-sm font-semibold"
            style={{ color: colors.gymbro.primaryForeground }}
          >
            {showForm ? "Fermer" : "+ Ajouter"}
          </Text>
        </TouchableOpacity>
      </View>

      {showForm && (
        <View
          className="mb-4 rounded-xl p-3"
          style={{ backgroundColor: colors.gymbro.background }}
        >
          <Text className="mb-1 text-xs" style={{ color: colors.gymbro.mutedForeground }}>
            Nom de l'objectif
          </Text>
          <TextInput
            style={{ ...inputStyle, backgroundColor: colors.gymbro.card }}
            placeholder="Ex. Marcher"
            placeholderTextColor={colors.gymbro.mutedForeground}
            value={title}
            onChangeText={setTitle}
          />

          <View className="mt-3 flex-row gap-2">
            <View className="flex-1">
              <Text className="mb-1 text-xs" style={{ color: colors.gymbro.mutedForeground }}>
                Valeur cible
              </Text>
              <TextInput
                style={{ ...inputStyle, backgroundColor: colors.gymbro.card }}
                placeholder="20000"
                placeholderTextColor={colors.gymbro.mutedForeground}
                keyboardType="decimal-pad"
                value={target}
                onChangeText={setTarget}
              />
            </View>
            <View className="flex-1">
              <Text className="mb-1 text-xs" style={{ color: colors.gymbro.mutedForeground }}>
                Unité (facultatif)
              </Text>
              <TextInput
                style={{ ...inputStyle, backgroundColor: colors.gymbro.card }}
                placeholder="pas"
                placeholderTextColor={colors.gymbro.mutedForeground}
                value={unit}
                onChangeText={setUnit}
              />
            </View>
          </View>

          <Text className="mb-1 mt-3 text-xs" style={{ color: colors.gymbro.mutedForeground }}>
            Période
          </Text>
          <View className="flex-row gap-2">
            {PERIODS.map((value) => (
              <TouchableOpacity
                key={value}
                onPress={() => setDays(value)}
                activeOpacity={0.8}
                className="rounded-full px-4 py-2"
                style={{
                  backgroundColor:
                    days === value ? colors.gymbro.primary : colors.gymbro.card,
                }}
              >
                <Text
                  className="text-sm font-semibold"
                  style={{
                    color:
                      days === value
                        ? colors.gymbro.primaryForeground
                        : colors.gymbro.foreground,
                  }}
                >
                  {value} jours
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            onPress={createGoal}
            disabled={saving}
            activeOpacity={0.85}
            className="mt-4 items-center rounded-full py-3"
            style={{
              backgroundColor: colors.gymbro.primary,
              opacity: saving ? 0.6 : 1,
            }}
          >
            <Text
              className="text-base font-semibold"
              style={{ color: colors.gymbro.primaryForeground }}
            >
              {saving ? "Enregistrement..." : "Créer l'objectif"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {goals.length === 0 && !showForm && (
        <Text style={{ color: colors.gymbro.mutedForeground }}>
          Aucun objectif pour l'instant. Fixe-toi une cible !
        </Text>
      )}

      {goals.map((goal) => {
        const info = statusInfo(goal.status);
        return (
          <View
            key={goal.id}
            className="mb-3 rounded-xl p-3"
            style={{ backgroundColor: colors.gymbro.background }}
          >
            <View className="flex-row items-center justify-between">
              <Text
                className="flex-1 pr-2 text-base font-semibold"
                style={{ color: colors.gymbro.foreground }}
                numberOfLines={1}
              >
                {goal.title}
              </Text>
              <Text className="text-xs font-semibold" style={{ color: info.color }}>
                {info.label}
              </Text>
            </View>

            <Text className="mt-1 text-sm" style={{ color: colors.gymbro.mutedForeground }}>
              {formatNumber(goal.currentValue)} / {formatNumber(goal.targetValue)}
              {goal.unit ? ` ${goal.unit}` : ""} · {goal.successRate} %
            </Text>

            <View
              className="mt-2 h-2 overflow-hidden rounded-full"
              style={{ backgroundColor: colors.gymbro.card }}
            >
              <View
                className="h-2 rounded-full"
                style={{ width: `${goal.successRate}%`, backgroundColor: info.color }}
              />
            </View>

            <Text className="mt-2 text-xs" style={{ color: colors.gymbro.mutedForeground }}>
              Du {goal.startDate} au {goal.endDate}
            </Text>

            <View className="mt-3 flex-row items-center gap-2">
              <TextInput
                style={{ ...inputStyle, flex: 1, backgroundColor: colors.gymbro.card }}
                placeholder="Ma progression"
                placeholderTextColor={colors.gymbro.mutedForeground}
                keyboardType="decimal-pad"
                value={progressInputs[goal.id] ?? ""}
                onChangeText={(text) =>
                  setProgressInputs((current) => ({ ...current, [goal.id]: text }))
                }
              />
              <TouchableOpacity
                onPress={() => updateProgress(goal)}
                activeOpacity={0.85}
                className="rounded-full px-4 py-3"
                style={{ backgroundColor: colors.gymbro.primary }}
              >
                <Text
                  className="text-sm font-semibold"
                  style={{ color: colors.gymbro.primaryForeground }}
                >
                  Mettre à jour
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => confirmDelete(goal)}
              className="mt-2 items-center"
            >
              <Text className="text-xs" style={{ color: colors.gymbro.destructive }}>
                Supprimer
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
}