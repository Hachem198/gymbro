import "./lib/i18n";
import "./styles/global.css";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { GymbroPage } from "./screens/home";
import { RegisterScreen } from "./screens/auth/register";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LoginScreen } from "./screens/auth/login";

function Root(): React.ReactElement {
  const [session, setSession] = useState<{ accessToken: string } | null>(null);
  const [mode, setMode] = useState<"register" | "login">("register");

  if (!session) {
    return mode === "register" ? (
      <RegisterScreen
        onAuthenticated={setSession}
        onSwitchToLogin={() => setMode("login")}
      />
    ) : (
      <LoginScreen
        onAuthenticated={setSession}
        onSwitchToRegister={() => setMode("register")}
      />
    );
  }
  return <GymbroPage />;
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