import { useThemeColors } from "@/contexts/ThemeContext";
import type { Gender, Goal, Level } from "@/lib/config/fitness";
import type { Profile } from "@gymbro/models";
import X from "lucide-react-native/dist/esm/icons/x";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  initialWindowMetrics,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { api } from "../../lib/api";
import { showErrorToast } from "../../lib/toast";
import { ChoiceChips } from "./ChoiceChips";
import { useProfileOptions } from "./useProfileOptions";

type ProfilePatch = Partial<Omit<Profile, "updatedAt">>;

type Draft = {
  heightCm: string;
  weightKg: string;
  yearOfBirth: string;
  gender: Gender;
  goal: Goal;
  level: Level;
};

function toDraft(profile: Profile): Draft {
  return {
    heightCm: String(profile.heightCm),
    weightKg: String(profile.weightKg),
    yearOfBirth: String(profile.yearOfBirth),
    gender: profile.gender as Gender,
    goal: profile.goal as Goal,
    level: profile.level as Level,
  };
}

function NumberField({
  label,
  unit,
  value,
  onChange,
  error,
  decimal = false,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  decimal?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <View className="mb-4 flex-1">
      <Text
        className="mb-2 text-sm font-semibold"
        style={{ color: colors.gymbro.foreground }}
      >
        {label}
      </Text>
      <View
        className="flex-row items-center rounded-xl px-4"
        style={{
          backgroundColor: colors.gymbro.card,
          borderWidth: 1,
          borderColor: error ? colors.gymbro.destructive : "transparent",
        }}
      >
        <TextInput
          className="flex-1 py-4 text-base"
          style={{ color: colors.gymbro.foreground }}
          value={value}
          onChangeText={onChange}
          keyboardType={decimal ? "decimal-pad" : "number-pad"}
          placeholderTextColor={colors.gymbro.mutedForeground}
        />
        <Text
          className="text-sm"
          style={{ color: colors.gymbro.mutedForeground }}
        >
          {unit}
        </Text>
      </View>
      {error && (
        <Text
          className="mt-1 text-xs"
          style={{ color: colors.gymbro.destructive }}
        >
          {error}
        </Text>
      )}
    </View>
  );
}

export function EditProfileSheet({
  visible,
  profile,
  onClose,
  onSaved,
}: {
  visible: boolean;
  profile: Profile;
  onClose: () => void;
  onSaved: (updated: Profile, previous: Profile) => void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const topInset = insets.top || initialWindowMetrics?.insets.top || 0;
  const bottomInset = insets.bottom || initialWindowMetrics?.insets.bottom || 0;
  const { goals, levels, genders } = useProfileOptions();
  const [draft, setDraft] = useState<Draft>(() => toDraft(profile));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) setDraft(toDraft(profile));
  }, [visible, profile]);

  const currentYear = new Date().getFullYear();
  const heightCm = Number(draft.heightCm);
  const weightKg = Number(draft.weightKg.replace(",", "."));
  const yearOfBirth = Number(draft.yearOfBirth);

  const errors = {
    heightCm:
      Number.isInteger(heightCm) && heightCm >= 80 && heightCm <= 260
        ? undefined
        : t("gymbro.profile.edit.heightError", "Between 80 and 260 cm"),
    weightKg:
      Number.isFinite(weightKg) && weightKg >= 20 && weightKg <= 400
        ? undefined
        : t("gymbro.profile.edit.weightError", "Between 20 and 400 kg"),
    yearOfBirth:
      Number.isInteger(yearOfBirth) &&
      yearOfBirth >= currentYear - 100 &&
      yearOfBirth <= currentYear - 10
        ? undefined
        : t("gymbro.profile.edit.birthYearError", "Invalid year of birth"),
  };
  const isValid = !errors.heightCm && !errors.weightKg && !errors.yearOfBirth;

  const patch: ProfilePatch = {};
  if (heightCm !== profile.heightCm) patch.heightCm = heightCm;
  if (weightKg !== profile.weightKg) patch.weightKg = weightKg;
  if (yearOfBirth !== profile.yearOfBirth) patch.yearOfBirth = yearOfBirth;
  if (draft.gender !== profile.gender) patch.gender = draft.gender;
  if (draft.goal !== profile.goal) patch.goal = draft.goal;
  if (draft.level !== profile.level) patch.level = draft.level;
  const hasChanges = Object.keys(patch).length > 0;

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  async function save() {
    if (!isValid || !hasChanges || saving) return;
    setSaving(true);
    console.log("Saving profile changes", Object.keys(patch));
    try {
      const updated = await api<Profile>("/profile", {
        method: "PATCH",
        body: patch,
      });
      console.log("Profile changes saved");
      onSaved(updated, profile);
    } catch (error) {
      console.error("Failed to save profile changes", error);
      showErrorToast(
        error instanceof Error
          ? error.message
          : t("gymbro.profile.edit.error", "Failed to save profile"),
      );
    } finally {
      setSaving(false);
    }
  }

  const canSave = isValid && hasChanges && !saving;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="overFullScreen"
      statusBarTranslucent
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
          flex: 1,
          backgroundColor: colors.gymbro.background,
          paddingTop: topInset,
          paddingBottom: bottomInset,
        }}
      >
        <View className="flex-row items-center justify-between px-6 pb-4 pt-3">
          <TouchableOpacity
            onPress={onClose}
            className="h-10 w-10 items-center justify-center rounded-full"
            style={{ backgroundColor: colors.gymbro.muted }}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={t("common.close", "Close")}
          >
            <X size={22} color={colors.gymbro.foreground} />
          </TouchableOpacity>
          <Text
            className="text-lg font-bold"
            style={{ color: colors.gymbro.foreground }}
          >
            {t("gymbro.profile.edit.title", "Edit profile")}
          </Text>
          <TouchableOpacity
            onPress={save}
            className="rounded-full px-4 py-2"
            style={{
              backgroundColor: colors.gymbro.primary,
              opacity: canSave ? 1 : 0.5,
            }}
            disabled={!canSave}
            activeOpacity={0.8}
          >
            {saving ? (
              <ActivityIndicator
                size="small"
                color={colors.gymbro.primaryForeground}
              />
            ) : (
              <Text
                className="text-sm font-semibold"
                style={{ color: colors.gymbro.primaryForeground }}
              >
                {t("gymbro.profile.edit.save", "Save")}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1 px-6"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-row gap-3">
            <NumberField
              label={t("gymbro.profile.weight", "Weight")}
              unit="kg"
              value={draft.weightKg}
              onChange={(value) => update("weightKg", value)}
              error={errors.weightKg}
              decimal
            />
            <NumberField
              label={t("gymbro.profile.height", "Height")}
              unit="cm"
              value={draft.heightCm}
              onChange={(value) => update("heightCm", value)}
              error={errors.heightCm}
            />
          </View>
          <NumberField
            label={t("gymbro.profile.birthYear", "Year of birth")}
            unit=""
            value={draft.yearOfBirth}
            onChange={(value) => update("yearOfBirth", value)}
            error={errors.yearOfBirth}
          />
          <ChoiceChips
            label={t("gymbro.profile.goal", "Goal")}
            options={goals}
            value={draft.goal}
            onChange={(value) => update("goal", value)}
            disabled={saving}
          />
          <ChoiceChips
            label={t("gymbro.profile.level", "Level")}
            options={levels}
            value={draft.level}
            onChange={(value) => update("level", value)}
            disabled={saving}
          />
          <ChoiceChips
            label={t("gymbro.profile.gender", "Gender")}
            options={genders}
            value={draft.gender}
            onChange={(value) => update("gender", value)}
            disabled={saving}
          />
          <View className="h-12" />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
