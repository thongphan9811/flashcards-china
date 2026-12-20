import type { Clock } from "./clock";
import type { Storage } from "./storage";
import { streakFromStudyDays, trackStreak } from "./streak";
import { emptyData, type AppData } from "./types";
import { upgradeCard } from "./upgradeCard";

/** Shared plumbing handed to every group of operations. */
export interface Store {
  clock: Clock;
  newId(): string;
  read(): AppData;
  write(change: (data: AppData) => AppData): void;
  /** Re-renders subscribers after a change that is not saved. */
  changed(): void;
  /** Calls `listener` after every change; returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
  /** Goes up on every change. */
  version(): number;
}

export function createStore(storage: Storage, clock: Clock): Store {
  const listeners = new Set<() => void>();
  let version = 0;
  // Defaults first, so data saved by an older version gains newer fields.
  const read = (): AppData => {
    const defaults = emptyData();
    const saved = storage.load();
    const data: AppData = {
      ...defaults,
      ...saved,
      cards: (saved?.cards ?? []).map(upgradeCard),
      settings: { ...defaults.settings, ...saved?.settings },
    };
    return data.streak ? data : { ...data, streak: streakFromStudyDays(data.studyDays) };
  };

  const changed = () => {
    version += 1;
    listeners.forEach((listener) => listener());
  };

  return {
    clock,
    // Not crypto.randomUUID: it is missing on plain-http LAN addresses.
    newId: () => `${clock.now().getTime().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
    read,
    write(change) {
      // Every change passes here, which is what lets the streak be trusted later.
      storage.save(trackStreak(change(read()), clock.now()));
      changed();
    },
    changed,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    version: () => version,
  };
}
