import { suggestPinyin } from "./pinyin";
import type { Result } from "./result";
import type { Store } from "./store";
import { WORD_TYPES, type Card, type WordType } from "./types";

export interface CardInput {
  hanzi: string;
  meaning: string;
  /** Generated from the hanzi when blank; otherwise kept as given. */
  pinyin?: string;
  wordTypes?: WordType[];
  example?: string;
}

export type CardFields = Required<CardInput>;

export type CardError = "deck-not-found" | "hanzi-required" | "meaning-required" | "duplicate";

export function trimCardInput(input: CardInput): CardFields {
  return {
    hanzi: input.hanzi.trim(),
    meaning: input.meaning.trim(),
    pinyin: input.pinyin?.trim() ?? "",
    // Each type once, always in the same order.
    wordTypes: WORD_TYPES.filter((type) => input.wordTypes?.includes(type)),
    example: input.example?.trim() ?? "",
  };
}

/** Whether another card in the deck already has this (trimmed) hanzi. */
export function isDuplicate(cards: Card[], deckId: string, hanzi: string, exceptCardId?: string): boolean {
  return cards.some((card) => card.deckId === deckId && card.hanzi === hanzi && card.id !== exceptCardId);
}

export function cardOperations(store: Store) {
  return {
    addCard(deckId: string, input: CardInput): Result<Card, CardError> {
      const fields = trimCardInput(input);
      const data = store.read();
      if (!data.decks.some((deck) => deck.id === deckId)) return { ok: false, error: "deck-not-found" };
      if (!fields.hanzi) return { ok: false, error: "hanzi-required" };
      if (!fields.meaning) return { ok: false, error: "meaning-required" };
      if (isDuplicate(data.cards, deckId, fields.hanzi)) return { ok: false, error: "duplicate" };

      const card: Card = {
        ...fields,
        pinyin: fields.pinyin || suggestPinyin(fields.hanzi),
        id: store.newId(),
        deckId,
        createdAt: store.clock.now().toISOString(),
      };
      store.write((current) => ({ ...current, cards: [...current.cards, card] }));
      return { ok: true, value: card };
    },

    listCards(deckId: string): Card[] {
      return store.read().cards.filter((card) => card.deckId === deckId);
    },

    suggestPinyin,
  };
}
