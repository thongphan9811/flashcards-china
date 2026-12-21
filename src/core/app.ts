import { backupOperations } from "./backup";
import { cardEditingOperations } from "./cardEditing";
import { cardOperations } from "./cards";
import type { Clock } from "./clock";
import { deckOperations } from "./decks";
import { hanziCheckOperations } from "./hanziCheck";
import { pasteOperations } from "./paste";
import { pinyinCheckOperations } from "./pinyinCheck";
import { settingsOperations } from "./settings";
import type { Storage } from "./storage";
import { createStore } from "./store";
import { streakOperations } from "./streak";
import { studyOperations } from "./study";

/** The composition point: each concern adds one line here. */
export function createApp({
  storage,
  clock,
  random = Math.random,
}: {
  storage: Storage;
  clock: Clock;
  /** A number in [0, 1); decides which card Skip jumps to. */
  random?: () => number;
}) {
  const store = createStore(storage, clock);
  return {
    subscribe: store.subscribe,
    version: store.version,
    ...deckOperations(store),
    ...cardOperations(store),
    ...cardEditingOperations(store),
    ...pasteOperations(store),
    ...pinyinCheckOperations(),
    ...hanziCheckOperations(),
    ...studyOperations(store, random),
    ...settingsOperations(store),
    ...streakOperations(store),
    ...backupOperations(store),
  };
}

export type App = ReturnType<typeof createApp>;
