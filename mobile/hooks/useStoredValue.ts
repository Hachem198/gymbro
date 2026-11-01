import { useState } from "react";

/** In-memory preference. Resets when the app reloads. */
export function useStoredValue<T>(
  _key: string,
  defaultValue: T,
): {
  value: T;
  setValue: (next: T) => void;
  isLoaded: boolean;
} {
  const [value, setValue] = useState<T>(defaultValue);
  return { value, setValue, isLoaded: true };
}
