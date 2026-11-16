import { useThemeColors } from "@/contexts/ThemeContext";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import { api } from "../../lib/api";
import { clearToken } from "../../lib/session";

export const ProfileTab: React.FC<{ onLogout: () => void }> = React.memo(
  ({ onLogout }) => {
    const { t } = useTranslation();
    const colors = useThemeColors();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
      console.log("Profile tab opened");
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

    return (
      <View
        className="flex-1 p-4 pb-24"
        style={{ backgroundColor: colors.gymbro.background }}
      >
        <Text
          className="text-3xl font-bold"
          style={{ color: colors.gymbro.foreground }}
        >
          {t("gymbro.tabs.profile", "Profile")}
        </Text>

        <TouchableOpacity
          className="mt-8 items-center rounded-full px-8 py-4"
          style={{
            backgroundColor: colors.gymbro.destructive,
            opacity: loading ? 0.6 : 1,
          }}
          onPress={logout}
          disabled={loading}
          activeOpacity={0.85}
        >
          <Text
            className="text-lg font-semibold"
            style={{ color: colors.gymbro.destructiveForeground }}
          >
            {loading
              ? t("gymbro.auth.loading", "Chargement...")
              : t("gymbro.auth.logout", "Se déconnecter")}
          </Text>
        </TouchableOpacity>
      </View>
    );
  },
);
