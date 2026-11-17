import { useThemeColors } from "@/contexts/ThemeContext";
import { Goal } from "@/lib/config/fitness";
import type { Profile } from "@gymbro/models";
import Activity from "lucide-react-native/dist/esm/icons/activity";
import Dumbbell from "lucide-react-native/dist/esm/icons/dumbbell";
import Heart from "lucide-react-native/dist/esm/icons/heart";
import Zap from "lucide-react-native/dist/esm/icons/zap";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { api } from "../../lib/api";
import { clearToken, getUserName } from "../../lib/session";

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

function StatTile({
  value,
  unit,
  label,
  big,
}: {
  value: string;
  unit: string;
  label: string;
  big: boolean;
}) {
  const colors = useThemeColors();
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        borderRadius: 16,
        paddingVertical: big ? 28 : 18,
        backgroundColor: colors.gymbro.card,
      }}
    >
      <Text
        style={{
          color: colors.gymbro.foreground,
          fontSize: big ? 36 : 26,
          fontWeight: "700",
        }}
      >
        {value}
        <Text style={{ fontSize: big ? 18 : 14, fontWeight: "500" }}>
          {" "}
          {unit}
        </Text>
      </Text>
      <Text
        style={{
          marginTop: 6,
          color: colors.gymbro.foreground,
          opacity: 0.7,
          fontSize: big ? 18 : 14,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

function InfoRow({
  label,
  value,
  big,
  last,
}: {
  label: string;
  value: string;
  big: boolean;
  last?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: big ? 20 : 14,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.gymbro.border,
      }}
    >
      <Text
        style={{
          color: colors.gymbro.foreground,
          opacity: 0.7,
          fontSize: big ? 20 : 16,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          color: colors.gymbro.foreground,
          fontWeight: "600",
          fontSize: big ? 20 : 16,
        }}
      >
        {value}
      </Text>
    </View>
  );
}

export const ProfileTab: React.FC<{ onLogout: () => void }> = React.memo(
  ({ onLogout }) => {
    const { t } = useTranslation();
    const colors = useThemeColors();
    const { width } = useWindowDimensions();
    const big = width >= 600;
    const [loading, setLoading] = useState(false);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [profileLoading, setProfileLoading] = useState(true);
    const [profileError, setProfileError] = useState<string | null>(null);
    const [name, setName] = useState<string | null>(null);

    useEffect(() => {
      getUserName()
        .then(setName)
        .catch(() => setName(null));
    }, []);

    useEffect(() => {
      api<Profile>("/profile")
        .then(setProfile)
        .catch((error) =>
          setProfileError(error instanceof Error ? error.message : "Erreur"),
        )
        .finally(() => setProfileLoading(false));
    }, []);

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
    const avatar = big ? 140 : 96;

    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.gymbro.background,
          paddingHorizontal: 16,
          paddingTop: 16,
        }}
      >
        <View style={{ width: "100%", maxWidth: 560, alignSelf: "center" }}>
          <Text
            style={{
              color: colors.gymbro.foreground,
              fontSize: big ? 36 : 30,
              fontWeight: "700",
            }}
          >
            {t("gymbro.tabs.profile", "Profile")}
          </Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            width: "100%",
            maxWidth: 560,
            alignSelf: "center",
            paddingTop: 16,
            paddingBottom: big ? 160 : 120,
          }}
        >
          {profileLoading && (
            <Text
              style={{
                color: colors.gymbro.foreground,
                opacity: 0.7,
                textAlign: "center",
              }}
            >
              {t("gymbro.auth.loading", "Chargement...")}
            </Text>
          )}

          {profileError && (
            <Text
              style={{ color: colors.gymbro.destructive, textAlign: "center" }}
            >
              {profileError}
            </Text>
          )}

          {profile && (
            <>
              <View style={{ alignItems: "center", marginBottom: 28 }}>
                <View
                  style={{
                    width: avatar,
                    height: avatar,
                    borderRadius: avatar / 2,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: colors.gymbro.primary,
                    borderWidth: 8,
                    borderColor: colors.gymbro.primary + "40",
                  }}
                >
                  <GoalIcon
                    size={big ? 64 : 44}
                    color={colors.gymbro.primaryForeground}
                  />
                </View>
                {name && (
                  <Text
                    style={{
                      marginTop: 16,
                      color: colors.gymbro.foreground,
                      fontSize: big ? 32 : 24,
                      fontWeight: "700",
                    }}
                  >
                    {name}
                  </Text>
                )}
              </View>

              <View style={{ flexDirection: "row", gap: 12, marginBottom: 16 }}>
                <StatTile
                  big={big}
                  value={String(profile.heightCm)}
                  unit="cm"
                  label={t("gymbro.profile.height", "Taille")}
                />
                <StatTile
                  big={big}
                  value={String(profile.weightKg)}
                  unit="kg"
                  label={t("gymbro.profile.weight", "Poids")}
                />
                <StatTile
                  big={big}
                  value={String(age)}
                  unit="ans"
                  label={t("gymbro.profile.age", "Âge")}
                />
              </View>

              <View
                style={{
                  borderRadius: 16,
                  paddingHorizontal: 16,
                  backgroundColor: colors.gymbro.card,
                }}
              >
                <InfoRow
                  big={big}
                  label={t("gymbro.profile.gender", "Genre")}
                  value={genderLabel(profile.gender)}
                />
                <InfoRow
                  big={big}
                  label={t("gymbro.profile.goal", "Objectif")}
                  value={goalLabel(profile.goal)}
                />
                <InfoRow
                  big={big}
                  last
                  label={t("gymbro.profile.birthYear", "Année de naissance")}
                  value={String(profile.yearOfBirth)}
                />
              </View>
            </>
          )}

          <TouchableOpacity
            style={{
              marginTop: 40,
              alignSelf: "stretch",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 999,
              paddingVertical: 16,
              paddingHorizontal: 32,
              backgroundColor: colors.gymbro.destructive,
              opacity: loading ? 0.6 : 1,
            }}
            onPress={logout}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text
              numberOfLines={1}
              style={{
                fontSize: 18,
                fontWeight: "600",
                textAlign: "center",
                color: colors.gymbro.destructiveForeground,
              }}
            >
              {loading
                ? t("gymbro.auth.loading", "Chargement...")
                : t("gymbro.auth.logout", "Se déconnecter")}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  },
);