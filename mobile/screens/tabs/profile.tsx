import { useThemeColors } from "@/contexts/ThemeContext";
import { Goal } from "@/lib/config/fitness";
import type { GymbroPlan } from "@/lib/types/fitness";
import type { Profile } from "@gymbro/models";
import Activity from "lucide-react-native/dist/esm/icons/activity";
import Dumbbell from "lucide-react-native/dist/esm/icons/dumbbell";
import Heart from "lucide-react-native/dist/esm/icons/heart";
import Pencil from "lucide-react-native/dist/esm/icons/pencil";
import Zap from "lucide-react-native/dist/esm/icons/zap";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { RegeneratePlanSheet } from "../../components/fitness/RegeneratePlanSheet";
import { EditProfileSheet } from "../../components/profile/EditProfileSheet";
import { api } from "../../lib/api";
import { useFitnessStore } from "../../lib/fitness-store";
import { findActivePlan } from "../../lib/planRegeneration";
import { clearToken, getUserName } from "../../lib/session";
import { showSuccessToast } from "../../lib/toast";

type IconType = React.ComponentType<{ size: number; color: string }>;

const GOAL_LABELS: Record<string, string> = {
  [Goal.MUSCLE_GAIN_STRENGTH]: "Musculation",
  [Goal.FAT_LOSS_HIIT]: "HIIT",
  [Goal.FAT_LOSS_CARDIO]: "Cardio",
  [Goal.GENERAL_FITNESS]: "Entraînement fonctionnel",
};

const GOAL_ICONS: Record<string, IconType> = {
  [Goal.MUSCLE_GAIN_STRENGTH]: Dumbbell,
  [Goal.FAT_LOSS_HIIT]: Zap,
  [Goal.FAT_LOSS_CARDIO]: Heart,
  [Goal.GENERAL_FITNESS]: Activity,
};

function goalLabel(goal: string): string {
  return GOAL_LABELS[goal] ?? goal.replace(/_/g, " ").toLowerCase();
}

function genderLabel(gender: string): string {
  return gender.toLowerCase() === "male" ? "Homme" : "Femme";
}

// iOS drops alerts presented while a modal is still animating out.
const MODAL_DISMISS_MS = 450;

const LEVEL_LABELS: Record<string, string> = {
  beginner: "Débutant",
  intermediate: "Intermédiaire",
  advanced: "Avancé",
};

function StatTile({
  value,
  unit,
  label,
}: {
  value: string;
  unit: string;
  label: string;
}) {
  const colors = useThemeColors();
  return (
    <View
      className="flex-1 rounded-3xl p-4"
      style={{ backgroundColor: colors.gymbro.card }}
    >
      <Text
        className="mb-2 text-sm font-medium"
        style={{ color: colors.gymbro.mutedForeground }}
      >
        {label}
      </Text>
      <Text
        className="text-2xl font-bold"
        style={{ color: colors.gymbro.foreground }}
      >
        {value}
        <Text
          className="text-sm font-medium"
          style={{ color: colors.gymbro.mutedForeground }}
        >
          {" "}
          {unit}
        </Text>
      </Text>
    </View>
  );
}

function InfoRow({
  label,
  value,
  icon,
  last,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  last?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <View
      className="flex-row items-center justify-between py-3.5"
      style={{
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.gymbro.border,
      }}
    >
      <Text
        className="text-sm"
        style={{ color: colors.gymbro.mutedForeground }}
      >
        {label}
      </Text>
      <View className="flex-row items-center gap-2">
        {icon}
        <Text
          className="text-sm font-semibold"
          style={{ color: colors.gymbro.foreground }}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

export const ProfileTab: React.FC<{ onLogout: () => void }> = React.memo(
  ({ onLogout }) => {
    const { t } = useTranslation();
    const colors = useThemeColors();
    const [loading, setLoading] = useState(false);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [profileLoading, setProfileLoading] = useState(true);
    const [profileError, setProfileError] = useState<string | null>(null);
    const [name, setName] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [regenPlan, setRegenPlan] = useState<GymbroPlan | null>(null);
    const plans = useFitnessStore((state) => state.plans);
    const storeProfile = useFitnessStore((state) => state.profile);
    const upsertStoreProfile = useFitnessStore((state) => state.upsertProfile);

    useEffect(() => {
      getUserName()
        .then(setName)
        .catch((error) => {
          console.error("Failed to load user name", error);
          setName(null);
        });
    }, []);

    useEffect(() => {
      api<Profile>("/profile")
        .then(setProfile)
        .catch((error) => {
          console.error("Failed to load profile", error);
          setProfileError(error instanceof Error ? error.message : "Erreur");
        })
        .finally(() => setProfileLoading(false));
    }, []);

    function handleProfileSaved(updated: Profile, previous: Profile) {
      setProfile(updated);
      setIsEditing(false);
      upsertStoreProfile({
        gender: updated.gender,
        level: updated.level,
        heightCm: updated.heightCm,
        weightKg: updated.weightKg,
        yearOfBirth: updated.yearOfBirth,
        overallGoal: updated.goal,
        healthCondition: storeProfile?.healthCondition,
        timeZone:
          storeProfile?.timeZone ??
          Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      showSuccessToast(t("gymbro.profile.edit.success", "Profile updated"));

      const affectsPlan =
        updated.goal !== previous.goal ||
        updated.level !== previous.level ||
        updated.weightKg !== previous.weightKg;
      const activePlan = affectsPlan ? findActivePlan(plans) : undefined;
      if (!activePlan) return;

      console.log("Profile change affects active plan", activePlan._id);
      setTimeout(() => promptRegenerate(activePlan), MODAL_DISMISS_MS);
    }

    function promptRegenerate(activePlan: GymbroPlan) {
      Alert.alert(
        t("gymbro.profile.edit.regenerateTitle", "Regenerate your plan?"),
        t(
          "gymbro.profile.edit.regenerateMessage",
          "Your profile changed. Regenerate \"{name}\" so it fits your new situation? Past workouts stay in your history.",
          { name: activePlan.name },
        ),
        [
          { text: t("gymbro.common.later", "Later"), style: "cancel" },
          {
            text: t("gymbro.plans.regenerate.action", "Regenerate"),
            onPress: () => setRegenPlan(activePlan),
          },
        ],
      );
    }

    async function logout() {
      setLoading(true);
      console.log("Logout requested");
      try {
        await api("/auth/logout", { method: "POST" });
        console.log("Logout request succeeded");
      } catch (error) {
        console.error("Logout request failed", error);
      } finally {
        try {
          await clearToken();
        } catch {
          // clearToken already logged the SecureStore failure.
        }
        setLoading(false);
        onLogout();
      }
    }

    const GoalIcon: IconType = profile
      ? (GOAL_ICONS[profile.goal] ?? Activity)
      : Activity;
    const age = profile ? new Date().getFullYear() - profile.yearOfBirth : 0;
    const initial = name?.trim().charAt(0).toUpperCase() || "?";

    return (
      <ScrollView
        className="flex-1"
        style={{ backgroundColor: colors.gymbro.background }}
        showsVerticalScrollIndicator={false}
      >
        <View className="p-4 pb-24">
          {/* Header */}
          <View className="mb-6 flex-row items-start justify-between">
            <View className="mr-3 flex-1">
              <Text
                className="mb-2 text-3xl font-bold"
                style={{ color: colors.gymbro.foreground }}
              >
                {t("gymbro.tabs.profile", "Profile")}
              </Text>
              <Text
                className="text-base"
                style={{ color: colors.gymbro.mutedForeground }}
              >
                {t("gymbro.profile.subtitle", "Your personal information")}
              </Text>
            </View>
            {profile && (
              <TouchableOpacity
                className="flex-row items-center rounded-full px-4 py-2"
                style={{ backgroundColor: colors.gymbro.card }}
                onPress={() => setIsEditing(true)}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={t("gymbro.profile.edit.button", "Edit profile")}
              >
                <Pencil
                  size={16}
                  color={colors.gymbro.primary}
                  style={{ marginRight: 6 }}
                />
                <Text
                  className="text-sm font-semibold"
                  style={{ color: colors.gymbro.foreground }}
                >
                  {t("gymbro.common.edit", "Edit")}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {profileLoading && (
            <Text
              className="py-12 text-center text-base"
              style={{ color: colors.gymbro.mutedForeground }}
            >
              {t("gymbro.auth.loading", "Chargement...")}
            </Text>
          )}

          {profileError && (
            <Text
              className="py-4 text-center text-sm"
              style={{ color: colors.gymbro.destructive }}
            >
              {profileError}
            </Text>
          )}

          {profile && (
            <>
              {/* Identity */}
              <View
                className="mb-6 flex-row items-center rounded-3xl p-4"
                style={{ backgroundColor: colors.gymbro.card }}
              >
                <View
                  className="h-14 w-14 items-center justify-center rounded-full"
                  style={{ backgroundColor: colors.gymbro.primary }}
                >
                  <Text
                    className="text-2xl font-bold"
                    style={{ color: colors.gymbro.primaryForeground }}
                  >
                    {initial}
                  </Text>
                </View>
                <View className="ml-4 flex-1">
                  {name && (
                    <Text
                      numberOfLines={1}
                      className="text-xl font-semibold"
                      style={{ color: colors.gymbro.foreground }}
                    >
                      {name}
                    </Text>
                  )}
                </View>
              </View>

              {/* Body stats */}
              <View className="mb-6">
                <Text
                  className="mb-4 text-xl font-semibold"
                  style={{ color: colors.gymbro.foreground }}
                >
                  {t("gymbro.profile.body", "Body")}
                </Text>
                <View className="flex-row gap-3">
                  <StatTile
                    value={String(profile.heightCm)}
                    unit="cm"
                    label={t("gymbro.profile.height", "Taille")}
                  />
                  <StatTile
                    value={String(profile.weightKg)}
                    unit="kg"
                    label={t("gymbro.profile.weight", "Poids")}
                  />
                  <StatTile
                    value={String(age)}
                    unit="ans"
                    label={t("gymbro.profile.age", "Âge")}
                  />
                </View>
              </View>

              {/* Details */}
              <View className="mb-6">
                <Text
                  className="mb-4 text-xl font-semibold"
                  style={{ color: colors.gymbro.foreground }}
                >
                  {t("gymbro.profile.details", "Details")}
                </Text>
                <View
                  className="rounded-3xl px-4"
                  style={{ backgroundColor: colors.gymbro.card }}
                >
                  <InfoRow
                    label={t("gymbro.profile.gender", "Genre")}
                    value={genderLabel(profile.gender)}
                  />
                  <InfoRow
                    label={t("gymbro.profile.goal", "Objectif")}
                    value={goalLabel(profile.goal)}
                    icon={<GoalIcon size={16} color={colors.gymbro.primary} />}
                  />
                  <InfoRow
                    label={t("gymbro.profile.level", "Niveau")}
                    value={LEVEL_LABELS[profile.level] ?? profile.level}
                  />
                  <InfoRow
                    last
                    label={t("gymbro.profile.birthYear", "Année de naissance")}
                    value={String(profile.yearOfBirth)}
                  />
                </View>
              </View>

              <EditProfileSheet
                visible={isEditing}
                profile={profile}
                onClose={() => setIsEditing(false)}
                onSaved={handleProfileSaved}
              />
            </>
          )}

          {regenPlan && (
            <RegeneratePlanSheet
              visible
              plan={regenPlan}
              onClose={() => setRegenPlan(null)}
            />
          )}

          <TouchableOpacity
            className="mt-2 items-center justify-center rounded-full py-4"
            style={{
              backgroundColor: colors.gymbro.primary,
              opacity: loading ? 0.6 : 1,
            }}
            onPress={logout}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text
              numberOfLines={1}
              className="text-base font-semibold"
              style={{ color: colors.gymbro.primaryForeground }}
            >
              {loading
                ? t("gymbro.auth.loading", "Chargement...")
                : t("gymbro.auth.logout", "Se déconnecter")}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  },
);
