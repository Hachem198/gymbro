import {
  BODY_PARTS,
  type BodyPart,
  Gender,
} from "@/lib/config/fitness";
import { Icon, type LucideIconName } from "../ui/Icon";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useFitnessStore } from "../../lib/fitness-store";
import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Text, TouchableOpacity, View } from "react-native";
import Body from "react-native-body-highlighter";
import {
  findBodyPartFromSlug,
  useBodyPartIcons,
  useHighlightedBodyParts,
} from "../../hooks/useBodyPartsMapping";
import { useTranslation } from "react-i18next";

export interface BodyPartsSelectorRef {
  open: () => void;
  close: () => void;
}

interface BodyPartsSelectorProps {
  selectedParts: string[];
  onPartsChange: (parts: string[]) => void;
  label?: string;
  required?: boolean;
  disabled?: boolean;
}

const sanitizeKey = (value: string) =>
  value.replace(/[^a-z0-9]+/gi, "_").toLowerCase();

const humanize = (value: string) =>
  value
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/^./, (str) => str.toUpperCase());

export const BodyPartsSelector = forwardRef<
  BodyPartsSelectorRef,
  BodyPartsSelectorProps
>(
  (
    {
      selectedParts,
      onPartsChange,
      label = "Body Parts",
      required = false,
      disabled = false,
    },
    ref,
  ) => {
    const colors = useThemeColors();
    const { t } = useTranslation();
    const bottomSheetRef = useRef<BottomSheetModal>(null);
    const [side, setSide] = useState<"front" | "back">("front");
    const bodyPartIcons = useBodyPartIcons();
    const highlightedParts = useHighlightedBodyParts(selectedParts);

    // Get user profile to determine gender
    const profile = useFitnessStore((state) => state.profile);
    const gender = profile?.gender === Gender.FEMALE ? "female" : "male";

    useImperativeHandle(ref, () => ({
      open: () => {
        bottomSheetRef.current?.present();
      },
      close: () => bottomSheetRef.current?.dismiss(),
    }));

    const getBodyPartLabel = (part: string) =>
      t(`gymbro.bodyParts.${sanitizeKey(part)}`, humanize(part));

    const handleBodyPartPress = (bodyPart: string) => {
      if (disabled) return;
      const isDeselecting = selectedParts.includes(bodyPart);
      let newParts = selectedParts.includes(bodyPart)
        ? selectedParts.filter((part) => part !== bodyPart)
        : [...selectedParts, bodyPart];

      // If deselecting any individual body part, also deselect full body and cardio
      if (isDeselecting && bodyPart !== "full body" && bodyPart !== "cardio") {
        newParts = newParts.filter(
          (part) => part !== "full body" && part !== "cardio",
        );
      }

      onPartsChange(newParts);
    };

    const handleListPartPress = (bodyPart: string) => {
      if (disabled) return;

      const isDeselecting = selectedParts.includes(bodyPart);
      let newParts = selectedParts.includes(bodyPart)
        ? selectedParts.filter((part) => part !== bodyPart)
        : [...selectedParts, bodyPart];

      // If deselecting any individual body part, also deselect full body and cardio
      if (isDeselecting && bodyPart !== "full body" && bodyPart !== "cardio") {
        newParts = newParts.filter(
          (part) => part !== "full body" && part !== "cardio",
        );
      }

      onPartsChange(newParts);
    };

    const renderBackdrop = (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
      />
    );

    const renderBodyDiagram = () => (
      <View className="items-center justify-center py-8">
        <Body
          data={highlightedParts}
          onBodyPartPress={(e, _side) => {
            // Find the corresponding body part from our enum
            const bodyPart = findBodyPartFromSlug(e.slug!);

            if (bodyPart) {
              handleBodyPartPress(bodyPart);
            }
          }}
          gender={gender}
          side={side}
          scale={1.7}
          border={colors.gymbro.border}
        />

        {/* Side Toggle */}
        <View className="mt-6 items-center">
          <View
            className="flex-row rounded-xl p-1"
            style={{ backgroundColor: colors.gymbro.muted }}
          >
            <TouchableOpacity
              className="flex-1 flex-row items-center justify-center rounded-lg px-4 py-2"
              style={{
                backgroundColor:
                  side === "front"
                    ? colors.gymbro.primary
                    : "transparent",
              }}
              onPress={() => setSide("front")}
              activeOpacity={0.7}
            >
              <Icon name="person-outline"
                size={16}
                color={
                  side === "front"
                    ? colors.gymbro.secondaryForeground
                    : colors.gymbro.foreground
                }
                style={{ marginRight: 6 }}
              />
              <Text
                className="text-sm font-medium"
                style={{
                  color:
                    side === "front"
                      ? colors.gymbro.secondaryForeground
                      : colors.gymbro.foreground,
                }}
              >
                {t("gymbro.bodyPartsSelector.front", "Front")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 flex-row items-center justify-center rounded-lg px-4 py-2"
              style={{
                backgroundColor:
                  side === "back" ? colors.gymbro.primary : "transparent",
              }}
              onPress={() => setSide("back")}
              activeOpacity={0.7}
            >
              <Icon name="body-outline"
                size={16}
                color={
                  side === "back"
                    ? colors.gymbro.secondaryForeground
                    : colors.gymbro.foreground
                }
                style={{ marginRight: 6 }}
              />
              <Text
                className="text-sm font-medium"
                style={{
                  color:
                    side === "back"
                      ? colors.gymbro.secondaryForeground
                      : colors.gymbro.foreground,
                }}
              >
                {t("gymbro.bodyPartsSelector.back", "Back")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );

    return (
      <>
        <View className="mb-4">
          <View className="mb-2 flex-row items-center">
            <Text
              className="text-base font-semibold"
              style={{ color: colors.gymbro.foreground }}
            >
              {label ??
                t("gymbro.bodyPartsSelector.defaultLabel", "Body Parts")}
              {required ? (
                <Text style={{ color: colors.gymbro.destructive }}>
                  {" "}
                  *
                </Text>
              ) : null}
            </Text>
          </View>

          <TouchableOpacity
            className="rounded-xl p-4"
            style={{
              backgroundColor: disabled
                ? colors.gymbro.muted
                : colors.gymbro.card,
              opacity: disabled ? 0.6 : 1,
            }}
            onPress={() => !disabled && bottomSheetRef.current?.present()}
            disabled={disabled}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center justify-between">
              <Text
                className="text-base"
                style={{
                  color:
                    selectedParts.length > 0
                      ? colors.gymbro.foreground
                      : colors.gymbro.mutedForeground,
                }}
              >
                {selectedParts.length > 0
                  ? t("gymbro.bodyPartsSelector.selectedCount", {
                      count: selectedParts.length,
                      defaultValue: `${selectedParts.length} selected`,
                    })
                  : t(
                      "gymbro.bodyPartsSelector.selectPrompt",
                      "Tap to select body parts",
                    )}
              </Text>
              <Icon name="chevron-down"
                size={20}
                color={colors.gymbro.mutedForeground}
              />
            </View>
          </TouchableOpacity>
        </View>

        <BottomSheetModal
          ref={bottomSheetRef}
          index={0}
          snapPoints={["85%"]}
          enablePanDownToClose
          enableDynamicSizing={false}
          backdropComponent={renderBackdrop}
          backgroundStyle={{ backgroundColor: colors.gymbro.background }}
          handleIndicatorStyle={{ backgroundColor: colors.gymbro.border }}
        >
          <BottomSheetScrollView
            contentContainerStyle={{ padding: 16, rowGap: 16 }}
          >
            <View className="mb-4">
              <Text
                className="text-lg font-semibold"
                style={{ color: colors.gymbro.foreground }}
              >
                {label ??
                  t(
                    "gymbro.bodyPartsSelector.defaultLabel",
                    "Body Parts",
                  )}
              </Text>
              <Text
                className="mt-1 text-sm"
                style={{ color: colors.gymbro.mutedForeground }}
              >
                {t(
                  "gymbro.bodyPartsSelector.instructions",
                  "Tap on the body diagram or use the list below to select body parts",
                )}
              </Text>
            </View>

            {/* Body Diagram */}
            {renderBodyDiagram()}

            {/* List of Body Parts */}
            <View className="mt-4">
              <Text
                className="mb-3 text-base font-semibold"
                style={{ color: colors.gymbro.foreground }}
              >
                {t(
                  "gymbro.bodyPartsSelector.listTitle",
                  "Body Parts List",
                )}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {BODY_PARTS.map((bodyPart) => {
                  const isSelected = selectedParts.includes(bodyPart);
                  const icon = bodyPartIcons[bodyPart as BodyPart];

                  return (
                    <TouchableOpacity
                      key={bodyPart}
                      className="flex-row items-center rounded-full px-4 py-2"
                      style={{
                        backgroundColor: isSelected
                          ? colors.gymbro.primary + "20"
                          : colors.gymbro.card,
                        borderWidth: isSelected ? 1 : 0,
                        borderColor: isSelected
                          ? colors.gymbro.primary
                          : "transparent",
                      }}
                      onPress={() => handleListPartPress(bodyPart)}
                      activeOpacity={0.7}
                    >
                      <Icon name={icon}
                        size={16}
                        color={
                          isSelected
                            ? colors.gymbro.primary
                            : colors.gymbro.mutedForeground
                        }
                        style={{ marginRight: 6 }}
                      />
                      <Text
                        className="text-sm font-medium"
                        style={{
                          color: isSelected
                            ? colors.gymbro.primary
                            : colors.gymbro.foreground,
                        }}
                      >
                        {getBodyPartLabel(bodyPart)}
                      </Text>
                      {isSelected && (
                        <Icon name="checkmark"
                          size={16}
                          color={colors.gymbro.primary}
                          style={{ marginLeft: 4 }}
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </BottomSheetScrollView>
        </BottomSheetModal>
      </>
    );
  },
);

BodyPartsSelector.displayName = "BodyPartsSelector";
