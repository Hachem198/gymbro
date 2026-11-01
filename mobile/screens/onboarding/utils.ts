export const convertHeight = (
  value: string,
  fromUnit: string,
  toUnit: string,
) => {
  const numValue = parseInt(value) || 0;
  if (fromUnit === toUnit) return numValue.toString();

  if (fromUnit === "cm" && toUnit === "ft") {
    // Convert cm to inches
    const inches = Math.round(numValue / 2.54);
    return inches.toString();
  }
  if (fromUnit === "ft" && toUnit === "cm") {
    // Convert inches to cm
    const cm = Math.round(numValue * 2.54);
    return cm.toString();
  }
  return value;
};
export const convertWeight = (
  value: string,
  fromUnit: string,
  toUnit: string,
) => {
  const numValue = parseInt(value) || 0;
  if (fromUnit === toUnit) return numValue.toString();

  if (fromUnit === "kg" && toUnit === "lb") {
    return Math.round(numValue * 2.205).toString();
  }
  if (fromUnit === "lb" && toUnit === "kg") {
    return Math.round(numValue / 2.205).toString();
  }
  return value;
};
