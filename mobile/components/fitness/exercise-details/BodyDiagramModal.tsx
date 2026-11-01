import { Icon } from "../../ui/Icon";
import { useThemeColors } from "@/contexts/ThemeContext";
import X from "lucide-react-native/dist/esm/icons/x";
import React, { useState } from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";
import Body from "react-native-body-highlighter";
import { useHighlightedBodyParts } from "../../../hooks/useBodyPartsMapping";

interface BodyDiagramModalProps {
  bodyParts: string[];
  title?: string;
  visible: boolean;
  onClose: () => void;
}

export const BodyDiagramModal: React.FC<BodyDiagramModalProps> = ({
  bodyParts,
  title = "Body Parts",
  visible,
  onClose,
}) => {
  const colors = useThemeColors();
  const [side, setSide] = useState<"front" | "back">("front");
  const highlightedParts = useHighlightedBodyParts(bodyParts);

  if (highlightedParts.length === 0) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.8)" }}
      >
        <View
          className="mx-4 rounded-3xl p-6"
          style={{
            backgroundColor: colors.fitnessBuddy.background,
            maxHeight: "80%",
            width: "90%",
          }}
        >
          {/* Header */}
          <View className="mb-4 flex-row items-center justify-between">
            <View className="flex-1 flex-row items-center">
              <Text
                className="mr-4 text-lg font-bold"
                style={{ color: colors.fitnessBuddy.foreground }}
              >
                {title}
              </Text>

              {/* Side Toggle */}
              <View
                className="flex-row rounded-xl p-1"
                style={{ backgroundColor: colors.fitnessBuddy.muted }}
              >
                <TouchableOpacity
                  className="flex-row items-center justify-center rounded-lg px-3 py-2"
                  style={{
                    backgroundColor:
                      side === "front"
                        ? colors.fitnessBuddy.primary
                        : "transparent",
                  }}
                  onPress={() => setSide("front")}
                  activeOpacity={0.7}
                >
                  <Icon name="person-outline"
                    size={14}
                    color={
                      side === "front"
                        ? colors.fitnessBuddy.secondaryForeground
                        : colors.fitnessBuddy.foreground
                    }
                    style={{ marginRight: 4 }}
                  />
                  <Text
                    className="text-xs font-medium"
                    style={{
                      color:
                        side === "front"
                          ? colors.fitnessBuddy.secondaryForeground
                          : colors.fitnessBuddy.foreground,
                    }}
                  >
                    Front
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="flex-row items-center justify-center rounded-lg px-3 py-2"
                  style={{
                    backgroundColor:
                      side === "back"
                        ? colors.fitnessBuddy.primary
                        : "transparent",
                  }}
                  onPress={() => setSide("back")}
                  activeOpacity={0.7}
                >
                  <Icon name="body-outline"
                    size={14}
                    color={
                      side === "back"
                        ? colors.fitnessBuddy.secondaryForeground
                        : colors.fitnessBuddy.foreground
                    }
                    style={{ marginRight: 4 }}
                  />
                  <Text
                    className="text-xs font-medium"
                    style={{
                      color:
                        side === "back"
                          ? colors.fitnessBuddy.secondaryForeground
                          : colors.fitnessBuddy.foreground,
                    }}
                  >
                    Back
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              onPress={onClose}
              className="ml-4 h-12 w-12 items-center justify-center rounded-full"
              style={{ backgroundColor: colors.fitnessBuddy.muted }}
              activeOpacity={0.6}
            >
              <X size={24} color={colors.fitnessBuddy.foreground} />
            </TouchableOpacity>
          </View>

          {/* Body Diagram */}
          <View className="items-center justify-center py-4">
            <Body
              data={highlightedParts}
              gender="male" // Default to male, could be dynamic based on user profile
              side={side}
              scale={2}
              border={colors.fitnessBuddy.border}
            />

            {/* Side Toggle */}
            <View className="mt-4 items-center">
              <View
                className="flex-row rounded-xl p-1"
                style={{ backgroundColor: colors.fitnessBuddy.muted }}
              >
                <TouchableOpacity
                  className="flex-1 flex-row items-center justify-center rounded-lg px-4 py-2"
                  style={{
                    backgroundColor:
                      side === "front"
                        ? colors.fitnessBuddy.primary
                        : "transparent",
                  }}
                  onPress={() => setSide("front")}
                  activeOpacity={0.7}
                >
                  <Icon name="person-outline"
                    size={16}
                    color={
                      side === "front"
                        ? colors.fitnessBuddy.secondaryForeground
                        : colors.fitnessBuddy.foreground
                    }
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    className="text-sm font-medium"
                    style={{
                      color:
                        side === "front"
                          ? colors.fitnessBuddy.secondaryForeground
                          : colors.fitnessBuddy.foreground,
                    }}
                  >
                    Front
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="flex-1 flex-row items-center justify-center rounded-lg px-4 py-2"
                  style={{
                    backgroundColor:
                      side === "back"
                        ? colors.fitnessBuddy.primary
                        : "transparent",
                  }}
                  onPress={() => setSide("back")}
                  activeOpacity={0.7}
                >
                  <Icon name="body-outline"
                    size={16}
                    color={
                      side === "back"
                        ? colors.fitnessBuddy.secondaryForeground
                        : colors.fitnessBuddy.foreground
                    }
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    className="text-sm font-medium"
                    style={{
                      color:
                        side === "back"
                          ? colors.fitnessBuddy.secondaryForeground
                          : colors.fitnessBuddy.foreground,
                    }}
                  >
                    Back
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Body Parts List */}
          <View className="mt-4">
            <Text
              className="mb-3 text-base font-semibold"
              style={{ color: colors.fitnessBuddy.foreground }}
            >
              Targeted Areas
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {bodyParts.map((bodyPart) => (
                <View
                  key={bodyPart}
                  className="flex-row items-center rounded-full px-3 py-2"
                  style={{
                    backgroundColor: colors.fitnessBuddy.primary + "20",
                    borderWidth: 1,
                    borderColor: colors.fitnessBuddy.primary,
                  }}
                >
                  <Text
                    className="text-sm font-medium"
                    style={{ color: colors.fitnessBuddy.primary }}
                  >
                    {bodyPart.charAt(0).toUpperCase() + bodyPart.slice(1)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};
