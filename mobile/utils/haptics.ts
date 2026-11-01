import * as Haptics from "expo-haptics";

export async function triggerHapticSoft(): Promise<void> {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
  } catch (error) {
    console.error("Haptic feedback failed:", error);
  }
}

export async function triggerHaptic(
  type: Haptics.ImpactFeedbackStyle | Haptics.NotificationFeedbackType,
): Promise<void> {
  try {
    if (
      type === Haptics.NotificationFeedbackType.Success ||
      type === Haptics.NotificationFeedbackType.Warning ||
      type === Haptics.NotificationFeedbackType.Error
    ) {
      await Haptics.notificationAsync(type);
      return;
    }
    await Haptics.impactAsync(type);
  } catch (error) {
    console.error("Haptic feedback failed:", error);
  }
}
