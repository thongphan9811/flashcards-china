import type { Result } from "./result";
import type { Store } from "./store";
import type { Deck } from "./types";

export interface DeckSummary extends Deck {
  wordCount: number;
}

export type DeckError = "name-required" | "deck-not-found";

export function deckOperations(store: Store) {
  const summaries = (): DeckSummary[] => {
    const { decks, cards } = store.read();
    return decks.map((deck) => ({
      ...deck,
      wordCount: cards.filter((card) => card.deckId === deck.id).length,
    }));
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
