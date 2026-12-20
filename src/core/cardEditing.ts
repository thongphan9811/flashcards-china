import { isDuplicate, trimCardInput, type CardError, type CardInput } from "./cards";
import { suggestPinyin } from "./pinyin";
import type { Result } from "./result";
import type { Store } from "./store";
import type { Card, WordType } from "./types";

export type CardEditError = CardError | "card-not-found";

export interface DeletedCard {
  card: Card;
  /** Puts the card back where it was, with everything it had. */
  undo(): Result<Card, CardEditError>;
}

/** Lower case without tone marks or accents, so any keyboard can find a word. */
const fold = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("đ", "d");

function matches(card: Card, query: string): boolean {
  const texts = [card.hanzi, card.meaning, card.pinyin, card.example];
  // Pinyin also matches typed without spaces between syllables.
  return texts.some((text) => fold(text).includes(query)) || fold(card.pinyin).replaceAll(" ", "").includes(query);
}

export function cardEditingOperations(store: Store) {
  return {
    /**
     * The deck's cards containing `query` in any text column (all of them when it
     * is blank), limited to those of `type` when one is given.
     */
    searchCards(deckId: string, query: string, type?: WordType): Card[] {
      const wanted = fold(query.trim());
      return store
        .read()
        .cards.filter(
          (card) => card.deckId === deckId && (!type || card.wordTypes.includes(type)) && matches(card, wanted),
        );
    },

    updateCard(cardId: string, input: CardInput): Result<Card, CardEditError> {
      const { cards } = store.read();
      const card = cards.find((c) => c.id === cardId);
      if (!card) return { ok: false, error: "card-not-found" };

      const fields = trimCardInput(input);
      if (!fields.hanzi) return { ok: false, error: "hanzi-required" };
      if (!fields.meaning) return { ok: false, error: "meaning-required" };
      if (isDuplicate(cards, card.deckId, fields.hanzi, cardId)) return { ok: false, error: "duplicate" };
      // Spread the existing card so review history and any other per-card state survive.
      const updated: Card = { ...card, ...fields, pinyin: fields.pinyin || suggestPinyin(fields.hanzi) };
      store.write((data) => ({ ...data, cards: data.cards.map((c) => (c.id === cardId ? updated : c)) }));
      return { ok: true, value: updated };
    },

    deleteCard(cardId: string): Result<DeletedCard, "card-not-found"> {
      const index = store.read().cards.findIndex((c) => c.id === cardId);
      if (index < 0) return { ok: false, error: "card-not-found" };
      const card = store.read().cards[index];
      store.write((data) => ({ ...data, cards: data.cards.filter((c) => c.id !== cardId) }));

      const undo = (): Result<Card, CardEditError> => {
        const { decks, cards } = store.read();
        const present = cards.find((c) => c.id === cardId);
        if (present) return { ok: true, value: present };
        if (!decks.some((deck) => deck.id === card.deckId)) return { ok: false, error: "deck-not-found" };
        if (isDuplicate(cards, card.deckId, card.hanzi)) return { ok: false, error: "duplicate" };
        store.write((data) => ({ ...data, cards: data.cards.toSpliced(index, 0, card) }));
        return { ok: true, value: card };
      };
      return { ok: true, value: { card, undo } };
    },
  };
}
