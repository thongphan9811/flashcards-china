export interface Deck {
  id: string;
  name: string;
  createdAt: string;
}

export interface Card {
  id: string;
  deckId: string;
  hanzi: string;
  meaning: string;
  pinyin: string;
  /** Empty string when not recorded. */
  hanViet: string;
  /** Empty string when not recorded. */
  example: string;
  createdAt: string;
}

/** Everything the app persists. */
export interface AppData {
  decks: Deck[];
  cards: Card[];
}

export function emptyData(): AppData {
  return { decks: [], cards: [] };
}
