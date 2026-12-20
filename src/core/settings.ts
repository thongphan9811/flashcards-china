import type { Result } from "./result";
import type { Store } from "./store";

export type SettingsError = "limit-invalid";

export function settingsOperations(store: Store) {
  return {
    newWordsPerDay(): number {
      return store.read().settings.newWordsPerDay;
    },

    /** 0 pauses new words. */
    setNewWordsPerDay(limit: number): Result<number, SettingsError> {
      if (!Number.isInteger(limit) || limit < 0) return { ok: false, error: "limit-invalid" };
      store.write((data) => ({ ...data, settings: { ...data.settings, newWordsPerDay: limit } }));
      return { ok: true, value: limit };
    },
  };
}
