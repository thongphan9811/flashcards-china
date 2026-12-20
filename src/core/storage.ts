import type { AppData } from "./types";

export interface Storage {
  /** `null` when nothing has been saved yet. */
  load(): Partial<AppData> | null;
  save(data: AppData): void;
}

export function memoryStorage(): Storage {
  let saved: string | null = null;
  return {
    // Serialised like the browser adapter, so callers never share objects with the store.
    load: () => (saved === null ? null : JSON.parse(saved)),
    save: (data) => {
      saved = JSON.stringify(data);
    },
  };
}
