import { backupOperations } from "./backup";
import { cardEditingOperations } from "./cardEditing";
import { cardOperations } from "./cards";
import type { Clock } from "./clock";
import { deckOperations } from "./decks";
import { pasteOperations } from "./paste";
import { settingsOperations } from "./settings";
import type { Storage } from "./storage";
import { createStore } from "./store";
import { streakOperations } from "./streak";
import { studyOperations } from "./study";

/** The composition point: each concern adds one line here. */
export function createApp({ storage, clock }: { storage: Storage; clock: Clock }) {
  const store = createStore(storage, clock);
  return {
    subscribe: store.subscribe,
    version: store.version,
    ...deckOperations(store),
    ...cardOperations(store),
    ...cardEditingOperations(store),
    ...pasteOperations(store),
    ...studyOperations(store),
    ...settingsOperations(store),
    ...streakOperations(store),
    ...backupOperations(store),
  };
}

export type App = ReturnType<typeof createApp>;
