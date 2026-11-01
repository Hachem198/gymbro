/** Push notifications are not wired in the standalone app. */
export function useNotifications(): {
  ensurePermissions: () => Promise<boolean>;
} {
  return {
    ensurePermissions: async () => {
      console.log("Skipping notification permission in standalone Fitness Buddy");
      return false;
    },
  };
}
