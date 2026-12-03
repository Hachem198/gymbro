import React, { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";
import { useTranslation } from "react-i18next";
import type { User } from "@gymbro/models";
import { useThemeColors } from "@/contexts/ThemeContext";
import { KeyboardAwareInput } from "../../components/shared";
import { api } from "../../lib/api";
import { setToken, setUserName } from "../../lib/session";

type AuthResult = { accessToken: string; user: User };

export function LoginScreen({
  onAuthenticated,
  onSwitchToRegister,
  onForgotPassword,
}: {
  onAuthenticated: () => void;
  onSwitchToRegister: () => void;
  onForgotPassword: () => void;
}) {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      const result = await api<AuthResult>("/auth/login", {
        method: "POST",
        body: { email, password },
        token: null,
      });
      await setToken(result.accessToken);
      await setUserName(result.user.name);
      console.log("Login succeeded");
      onAuthenticated();
    } catch (error) {
      console.error("Login failed", error);
      Toast.show({
        type: "error",
        text1: error instanceof Error ? error.message : "Erreur",
      });
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    backgroundColor: colors.gymbro.card,
    color: colors.gymbro.foreground,
  };

  return (
    <View
      className="flex-1 justify-center px-6"
      style={{ backgroundColor: colors.gymbro.background }}
    >
      <Text
        className="mb-8 text-center text-4xl font-bold"
        style={{ color: colors.gymbro.foreground }}
      >
        {t("gymbro.auth.login.title", "Connexion")}
      </Text>

      <Text
        className="mb-2 text-base font-semibold"
        style={{ color: colors.gymbro.foreground }}
      >
        {t("gymbro.auth.email", "Email")}
      </Text>
      <KeyboardAwareInput
        className="mb-4 rounded-xl p-4 text-base"
        style={inputStyle}
        placeholder="email@exemple.com"
        placeholderTextColor={colors.gymbro.mutedForeground}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text
        className="mb-2 text-base font-semibold"
        style={{ color: colors.gymbro.foreground }}
      >
        {t("gymbro.auth.password", "Mot de passe")}
      </Text>
      <KeyboardAwareInput
        className="mb-6 rounded-xl p-4 text-base"
        style={inputStyle}
        placeholder={t("gymbro.auth.password", "Mot de passe")}
        placeholderTextColor={colors.gymbro.mutedForeground}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        className="items-center rounded-full px-8 py-4"
        style={{ backgroundColor: colors.gymbro.primary, opacity: loading ? 0.6 : 1 }}
        onPress={submit}
        disabled={loading}
        activeOpacity={0.85}
      >
        <Text
          className="text-lg font-semibold"
          style={{ color: colors.gymbro.primaryForeground }}
        >
          {loading
            ? t("gymbro.auth.loading", "Chargement...")
            : t("gymbro.auth.login.button", "Se connecter")}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity className="mt-6 items-center" onPress={onForgotPassword}>
        <Text style={{ color: colors.gymbro.mutedForeground }}>
          Mot de passe oublié ?
        </Text>
      </TouchableOpacity>
      <TouchableOpacity className="mt-6 items-center" onPress={onSwitchToRegister}>
        <Text style={{ color: colors.gymbro.mutedForeground }}>
          {t("gymbro.auth.login.switch", "Pas encore de compte ? S'inscrire")}
        </Text>
      </TouchableOpacity>
    </View>
  );
}