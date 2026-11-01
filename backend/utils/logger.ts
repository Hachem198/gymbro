/**
 * The only logger. Prefixes every line so backend output is easy to spot
 * next to the Expo logs.
 */
export const logger = {
  info(message: string): void {
    console.log(`[backend] ${message}`);
  },
  error(message: string, error?: unknown): void {
    if (error === undefined) {
      console.error(`[backend] ${message}`);
      return;
    }
    console.error(`[backend] ${message}`, error);
  },
};
