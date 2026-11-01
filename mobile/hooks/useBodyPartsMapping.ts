import { useMemo } from "react";
import type { ExtendedBodyPart } from "react-native-body-highlighter";
import { BodyPart } from "@/lib/config/fitness";

type BodySlug =
  | "abs"
  | "adductors"
  | "ankles"
  | "biceps"
  | "calves"
  | "chest"
  | "deltoids"
  | "feet"
  | "forearm"
  | "gluteal"
  | "hamstring"
  | "hands"
  | "hair"
  | "head"
  | "knees"
  | "lower-back"
  | "neck"
  | "obliques"
  | "quadriceps"
  | "tibialis"
  | "trapezius"
  | "triceps"
  | "upper-back";

// Mapping between our BodyPart enum and react-native-body-highlighter slugs
const BODY_PART_MAPPING: Record<BodyPart, { slugs: BodySlug[] }> = {
  [BodyPart.NECK]: { slugs: ["neck", "head", "hair"] },
  [BodyPart.SHOULDERS]: { slugs: ["deltoids"] },
  [BodyPart.CHEST]: { slugs: ["chest"] },
  [BodyPart.ARMS]: { slugs: ["biceps", "triceps", "forearm", "hands"] },
  [BodyPart.BACK]: { slugs: ["upper-back", "lower-back", "trapezius"] },
  [BodyPart.WAIST]: { slugs: ["abs", "obliques"] },
  [BodyPart.UPPER_LEGS]: {
    slugs: ["quadriceps", "hamstring", "gluteal", "knees", "adductors"],
  },
  [BodyPart.LOWER_LEGS]: { slugs: ["calves", "tibialis", "ankles", "feet"] },
  [BodyPart.FULL_BODY]: {
    slugs: [
      "chest",
      "upper-back",
      "lower-back",
      "biceps",
      "triceps",
      "forearm",
      "hands",
      "abs",
      "obliques",
      "adductors",
      "quadriceps",
      "hamstring",
      "gluteal",
      "knees",
      "calves",
      "tibialis",
      "deltoids",
      "trapezius",
      "neck",
      "head",
      "hair",
      "ankles",
      "feet",
    ],
  },
  [BodyPart.CARDIO]: {
    slugs: ["chest", "abs", "quadriceps", "hamstring", "calves", "deltoids"],
  },
};

// Body part icons for the list
export const bodyPartIcons: Record<BodyPart, string> = {
  [BodyPart.NECK]: "person-outline",
  [BodyPart.SHOULDERS]: "fitness-outline",
  [BodyPart.CHEST]: "heart-outline",
  [BodyPart.ARMS]: "fitness-outline",
  [BodyPart.BACK]: "body-outline",
  [BodyPart.WAIST]: "ellipse-outline",
  [BodyPart.UPPER_LEGS]: "fitness-outline",
  [BodyPart.LOWER_LEGS]: "walk-outline",
  [BodyPart.FULL_BODY]: "body-outline",
  [BodyPart.CARDIO]: "heart-outline",
};

export const useBodyPartsMapping = () => {
  return useMemo(() => BODY_PART_MAPPING, []);
};

export const useBodyPartIcons = () => {
  return useMemo(() => bodyPartIcons, []);
};

/**
 * Convert body parts array to ExtendedBodyPart format for the highlighter
 */
export const useHighlightedBodyParts = (
  bodyParts: string[],
): ExtendedBodyPart[] => {
  return useMemo(() => {
    if (!bodyParts || bodyParts.length === 0) return [];

    return bodyParts
      .map((bodyPart) => {
        const mapping = BODY_PART_MAPPING[bodyPart as BodyPart];
        if (!mapping) return null;

        return mapping.slugs.map((slug) => ({
          slug,
          intensity: 2,
        }));
      })
      .filter(Boolean)
      .flat() as ExtendedBodyPart[];
  }, [bodyParts]);
};

/**
 * Find the corresponding body part from a slug
 */
export const findBodyPartFromSlug = (slug: BodySlug): BodyPart | null => {
  const bodyPart = Object.entries(BODY_PART_MAPPING).find(([, mapping]) =>
    mapping.slugs.includes(slug),
  )?.[0] as BodyPart;

  return bodyPart || null;
};
