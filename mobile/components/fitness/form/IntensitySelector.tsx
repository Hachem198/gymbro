import React from "react";
import { useTranslation } from "react-i18next";
import { GridSelector } from "./GridSelector";

interface IntensitySelectorProps {
  selectedIntensity: string;
  onIntensityChange: (intensity: string) => void;
  disabled?: boolean;
}

const intensityOptions = [
  { id: "low", label: "Low", icon: "leaf-outline" },
  { id: "moderate", label: "Moderate", icon: "walk-outline" },
  { id: "high", label: "High", icon: "flame-outline" },
];

export const IntensitySelector: React.FC<IntensitySelectorProps> = ({
  selectedIntensity,
  onIntensityChange,
  disabled = false,
}) => {
  const { t } = useTranslation();

  return (
    <GridSelector
      label={t("fitnessBuddy.workoutForm.intensity", "Intensity")}
      options={intensityOptions}
      selectedValue={selectedIntensity}
      onValueChange={onIntensityChange}
      disabled={disabled}
      columns={3}
    />
  );
};
