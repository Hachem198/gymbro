import { View } from "react-native";
import { useThemeColors } from "../../contexts/ThemeContext";

export const Segments = ({
  totalSteps,
  step,
}: {
  totalSteps: number;
  step: number;
}) => {
  const colors = useThemeColors();
  return (
    <View className="mb-8 flex-row gap-2">
      {Array.from({ length: totalSteps }).map((_, i) => (
        <View
          key={i}
          className="h-1 flex-1 rounded-sm"
          style={{
            backgroundColor:
              i === step ? colors.fitnessBuddy.foreground : colors.primary,
          }}
        />
      ))}
    </View>
  );
};
