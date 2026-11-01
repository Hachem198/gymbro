import { useThemeColors } from "@/contexts/ThemeContext";
import Play from "lucide-react-native/dist/esm/icons/play";
import React from "react";
import { Text, View } from "react-native";
import { Image } from "expo-image";

interface ExerciseGifViewerProps {
  gifUrl?: string;
  exerciseName: string;
}

export const ExerciseGifViewer: React.FC<ExerciseGifViewerProps> = ({
  gifUrl,
  exerciseName,
}) => {
  const colors = useThemeColors();

  if (!gifUrl) {
    return (
      <View
        className="h-64 w-64 items-center justify-center self-center rounded-full"
        style={{
          backgroundColor: colors.gymbro.muted,
          borderWidth: 3,
          borderColor: colors.gymbro.card,
        }}
      >
        <Play size={48} color={colors.gymbro.mutedForeground} />
        <Text
          className="mt-2 text-sm"
          style={{ color: colors.gymbro.mutedForeground }}
        >
          No preview available
        </Text>
      </View>
    );
  }

  return (
    <View
      className="h-64 w-64 self-center rounded-full"
      style={{
        backgroundColor: colors.gymbro.muted,
        borderWidth: 3,
        borderColor: colors.gymbro.primary,
        padding: 3,
      }}
    >
      <View className="h-full w-full overflow-hidden rounded-full">
        <Image
          source={{ uri: gifUrl }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
          accessibilityLabel={`${exerciseName} demonstration`}
        />
      </View>
    </View>
  );
};
