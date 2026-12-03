import React, { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";
import { useThemeColors } from "@/contexts/ThemeContext";
import { KeyboardAwareInput } from "../../components/shared";
import { api } from "../../lib/api";

export function ForgotPasswordScreen({ onBack }: { onBack: () => void }) {
  const colors = useThemeColors();
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function requestCode() {
    setLoading(true);
    try {
      const result = await api<{ message: string; resetCode?: string }>(
        "/auth/forgot-password",
        { method: "POST", body: { email }, token: null },
      );
      if (result.resetCode) {
        Toast.show({ type: "info", text1: `Code (test) : ${result.resetCode}` });
      }
      setStep("reset");
    } catch (error) {
      Toast.show({
        type: "error",
        text1: error instanceof Error ? error.message : "Erreur",
      });
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword() {
    setLoading(true);
    try {
      await api<{ message: string }>("/auth/reset-password", {
        method: "POST",
        body: { email, code, newPassword },
        token: null,
      });
      Toast.show({ type: "success", text1: "Mot de passe modifié" });
      onBack();
    } catch (error) {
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
        className="mb-8 text-center text-3xl font-bold"
        style={{ color: colors.gymbro.foreground }}
      >
        Mot de passe oublié
      </Text>

      <Text
        className="mb-2 text-base font-semibold"
        style={{ color: colors.gymbro.foreground }}
      >
        Email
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
        editable={step === "email"}
      />

      {step === "reset" && (
        <>
          <Text
            className="mb-2 text-base font-semibold"
            style={{ color: colors.gymbro.foreground }}
          >
            Code reçu (6 chiffres)
          </Text>
          <KeyboardAwareInput
            className="mb-4 rounded-xl p-4 text-base"
            style={inputStyle}
            placeholder="123456"
            placeholderTextColor={colors.gymbro.mutedForeground}
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
          />
          <Text
            className="mb-2 text-base font-semibold"
            style={{ color: colors.gymbro.foreground }}
          >
            Nouveau mot de passe
          </Text>
          <KeyboardAwareInput
            className="mb-6 rounded-xl p-4 text-base"
            style={inputStyle}
            placeholder="8 caractères minimum"
            placeholderTextColor={colors.gymbro.mutedForeground}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />
        </>
      )}

      <TouchableOpacity
        className="items-center rounded-full px-8 py-4"
        style={{ backgroundColor: colors.gymbro.primary, opacity: loading ? 0.6 : 1 }}
        onPress={step === "email" ? requestCode : resetPassword}
        disabled={loading}
        activeOpacity={0.85}
      >
        <Text
          className="text-lg font-semibold"
          style={{ color: colors.gymbro.primaryForeground }}
        >
          {loading
            ? "Chargement..."
            : step === "email"
              ? "Recevoir le code"
              : "Changer le mot de passe"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity className="mt-6 items-center" onPress={onBack}>
        <Text style={{ color: colors.gymbro.mutedForeground }}>
          Retour à la connexion
        </Text>
      </TouchableOpacity>
    </View>
  );
}