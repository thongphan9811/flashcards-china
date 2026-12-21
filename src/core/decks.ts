import type { Result } from "./result";
import type { Store } from "./store";
import { sessionQueue } from "./study";
import type { Deck } from "./types";

export interface DeckSummary extends Deck {
  wordCount: number;
  /** Cards a session of this deck would ask now. */
  dueCount: number;
  /** Cards a typing session of this deck would ask now. */
  typingCount: number;
}

export type DeckError = "name-required" | "deck-not-found";

export function deckOperations(store: Store) {
  const summaries = (): DeckSummary[] => {
    const data = store.read();
    const { decks, cards } = data;
    const now = store.clock.now();
    return decks.map((deck) => {
      const own = cards.filter((card) => card.deckId === deck.id);
      return {
        ...deck,
        wordCount: own.length,
        dueCount: sessionQueue(data, now, deck.id).length,
        typingCount: sessionQueue(data, now, deck.id, undefined, "recall").length,
      };
    });
  };

  return {
    createDeck(name: string): Result<Deck, DeckError> {
      const trimmed = name.trim();
      if (!trimmed) return { ok: false, error: "name-required" };
      const deck: Deck = { id: store.newId(), name: trimmed, createdAt: store.clock.now().toISOString() };
      store.write((data) => ({ ...data, decks: [...data.decks, deck] }));
      return { ok: true, value: deck };
    },

    renameDeck(deckId: string, name: string): Result<Deck, DeckError> {
      const trimmed = name.trim();
      if (!trimmed) return { ok: false, error: "name-required" };
      const deck = store.read().decks.find((d) => d.id === deckId);
      if (!deck) return { ok: false, error: "deck-not-found" };
      const renamed = { ...deck, name: trimmed };
      store.write((data) => ({ ...data, decks: data.decks.map((d) => (d.id === deckId ? renamed : d)) }));
      return { ok: true, value: renamed };
    },

    /** Removes the deck together with all its cards. */
    deleteDeck(deckId: string): Result<Deck, DeckError> {
      const deck = store.read().decks.find((d) => d.id === deckId);
      if (!deck) return { ok: false, error: "deck-not-found" };
      store.write((data) => ({
        ...data,
        decks: data.decks.filter((d) => d.id !== deckId),
        cards: data.cards.filter((card) => card.deckId !== deckId),
      }));
      return { ok: true, value: deck };
    },

    listDecks: summaries,

    getDeck(deckId: string): DeckSummary | undefined {
      return summaries().find((deck) => deck.id === deckId);
    },
  };
}
