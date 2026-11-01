import React from "react";
import { GridSelector } from "./GridSelector";

interface WorkoutTypeSelectorProps {
  selectedType: string;
  onTypeChange: (type: string) => void;
  disabled?: boolean;
}

const workoutTypes = [
  { id: "running", label: "Course", icon: "walk-outline" },
  { id: "cycling", label: "Vélo", icon: "bicycle-outline" },
  { id: "walking", label: "Marche", icon: "footsteps-outline" },
  { id: "strength", label: "Musculation", icon: "barbell-outline" },
  { id: "hiit", label: "HIIT", icon: "flash-outline" },
  { id: "yoga", label: "Yoga", icon: "leaf-outline" },
  { id: "swimming", label: "Natation", icon: "water-outline" },
  { id: "custom", label: "Personnalisé", icon: "add-circle-outline" },
];

export const WorkoutTypeSelector: React.FC<WorkoutTypeSelectorProps> = ({
  selectedType,
  onTypeChange,
  disabled = false,
}) => {
  return (
    <GridSelector
      options={workoutTypes}
      selectedValue={selectedType}
      onValueChange={onTypeChange}
      disabled={disabled}
      columns={3}
    />
  );
};
