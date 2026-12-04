import "./lib/i18n";
import "./styles/global.css";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { GymbroPage } from "./screens/home";
import { RegisterScreen } from "./screens/auth/register";
import { ThemeProvider, useThemeColors } from "./contexts/ThemeContext";
import { LoginScreen } from "./screens/auth/login";
import { setUnauthorizedHandler } from "./lib/api";
import { getToken } from "./lib/session";
import { ForgotPasswordScreen } from "./screens/auth/forgot-password";

function Root(): React.ReactElement {
  const colors = useThemeColors();
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [mode, setMode] = useState<"register" | "login" | "forgot">("login");

  useEffect(() => {
    setUnauthorizedHandler(() => {
      console.log("Session expired, returning to login");
      setAuthed(false);
      setMode("login");
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    let active = true;
    getToken()
      .then((token) => {
        if (!active) return;
        if (token) {
          console.log("Stored session found");
          setAuthed(true);
          return;
        }
        console.log("No stored session");
      })
      .catch((error: unknown) => {
        console.error("Failed to restore session", error);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.gymbro.background }} />
    );
  }

  if (!authed) {
    if (mode === "forgot") {
      return <ForgotPasswordScreen onBack={() => setMode("login")} />;
    }
    return mode === "register" ? (
      <RegisterScreen
        onAuthenticated={() => setAuthed(true)}
        onSwitchToLogin={() => setMode("login")}
      />
    ) : (
      <LoginScreen
        onAuthenticated={() => setAuthed(true)}
        onSwitchToRegister={() => setMode("register")}
        onForgotPassword={() => setMode("forgot")}
      />
    );
  }
  
  return <GymbroPage onLogout={() => setAuthed(false)} />;
}

export default function App(): React.ReactElement {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <BottomSheetModalProvider>
            <StatusBar style="dark" />
            <Root />
            <Toast />
          </BottomSheetModalProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
