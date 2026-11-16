/**
 * Exercise name to the id stored on the exercises table.
 * Lowercase, trimmed, non-alphanumeric runs become a single hyphen.
 */
export function toExerciseId(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
