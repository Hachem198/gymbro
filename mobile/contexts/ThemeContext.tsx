import React, { createContext, useContext } from "react";
import { lightTheme as fitnessPalette } from "./fitness-app-theme";

const colors = {
  background: fitnessPalette.background,
  backgroundSecondary: fitnessPalette.muted,
  surface: fitnessPalette.card,
  surfaceSecondary: fitnessPalette.card,
  textPrimary: fitnessPalette.foreground,
  textSecondary: fitnessPalette.mutedForeground,
  textMuted: fitnessPalette.mutedForeground,
  border: fitnessPalette.border,
  borderLight: fitnessPalette.border,
  primary: fitnessPalette.primary,
  primaryHover: fitnessPalette.primary,
  accent: fitnessPalette.accent,
  accentHover: fitnessPalette.accent,
  success: fitnessPalette.chart3,
  error: fitnessPalette.destructive,
  warning: fitnessPalette.chart4,
  foreground: fitnessPalette.foreground,
  fitnessBuddy: fitnessPalette,
  budgetBuddy: fitnessPalette,
};

type ThemeColors = typeof colors;

const ThemeContext = createContext<ThemeColors>(colors);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return (
    <ThemeContext.Provider value={colors}>{children}</ThemeContext.Provider>
  );
};

export const useThemeColors = (): ThemeColors => useContext(ThemeContext);
