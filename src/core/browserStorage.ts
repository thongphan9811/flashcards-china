import type { Storage } from "./storage";

const KEY = "flashcards.data";

/** Unreadable data throws rather than looking empty, so it is never overwritten. */
export function browserStorage(area: globalThis.Storage): Storage {
  return {
    load: () => {
      const saved = area.getItem(KEY);
      return saved === null ? null : JSON.parse(saved);
    },
    save: (data) => area.setItem(KEY, JSON.stringify(data)),
  };
}
