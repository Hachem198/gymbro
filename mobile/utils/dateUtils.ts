import * as Localization from "expo-localization";

export type DateFormat = "default" | "dd/mm/yyyy" | "mm/dd/yyyy" | "yyyy-mm-dd";

/**
 * Format a date according to user's preferred format or locale
 */
export const formatDateWithLocale = (
  date: Date,
  format?: DateFormat,
): string => {
  const locale = Localization.getLocales()[0];

  if (format && format !== "default") {
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();

    switch (format) {
      case "dd/mm/yyyy":
        return `${day}/${month}/${year}`;
      case "mm/dd/yyyy":
        return `${month}/${day}/${year}`;
      case "yyyy-mm-dd":
        return `${year}-${month}-${day}`;
      default:
        return date.toLocaleDateString(locale?.languageTag);
    }
  }

  // Default: use system locale
  return date.toLocaleDateString(locale?.languageTag);
};

/**
 * Format a timestamp according to user's preferred format
 */
export const formatTimestampWithLocale = (
  timestamp: number,
  format?: DateFormat,
): string => {
  return formatDateWithLocale(new Date(timestamp), format);
};

/**
 * Parse ISO date string from backend and format it according to user preferences
 */
export const formatBackendDate = (
  isoDateString: string,
  format?: DateFormat,
): string => {
  // Handle both single dates and date ranges
  if (isoDateString.includes(" - ")) {
    const [startStr, endStr] = isoDateString.split(" - ");
    const startDate = new Date(startStr + "T00:00:00");
    const endDate = new Date(endStr + "T00:00:00");
    return `${formatDateWithLocale(startDate, format)} - ${formatDateWithLocale(endDate, format)}`;
  } else {
    const date = new Date(isoDateString + "T00:00:00");
    return formatDateWithLocale(date, format);
  }
};

/**
 * Get available date format options for settings
 */
export const getDateFormatOptions = () => [
  { label: "System Default", value: "default" as DateFormat },
  { label: "DD/MM/YYYY", value: "dd/mm/yyyy" as DateFormat },
  { label: "MM/DD/YYYY", value: "mm/dd/yyyy" as DateFormat },
  { label: "YYYY-MM-DD", value: "yyyy-mm-dd" as DateFormat },
];

/**
 * Get display name for a date format
 */
export const getDateFormatDisplayName = (format: DateFormat): string => {
  const options = getDateFormatOptions();
  const option = options.find((opt) => opt.value === format);
  return option?.label || "System Default";
};

/**
 * Get example date string for a format (for preview purposes)
 */
export const getDateFormatExample = (format: DateFormat): string => {
  const sampleDate = new Date(2024, 0, 15); // January 15, 2024
  return formatDateWithLocale(sampleDate, format);
};
