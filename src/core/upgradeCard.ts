import type { Card } from "./types";

/** Brings a card saved by v1 up to date: its Hán Việt is dropped and it starts with no word types. */
export function upgradeCard(saved: Card): Card {
  const card: Card & { hanViet?: unknown } = { ...saved, wordTypes: saved.wordTypes ?? [] };
  delete card.hanViet;
  return card;
}
