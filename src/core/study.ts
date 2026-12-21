import { localDate, nextLocalDate } from "./localDate";
import type { Result } from "./result";
import { isDue, review, type Rating } from "./scheduling";
import type { Store } from "./store";
import type { AppData, Card, Direction, LocalDate, StudyDay, WordType } from "./types";

export type { Rating } from "./scheduling";

export interface StudyCard {
  card: Card;
  direction: Direction;
}

export interface StudySession {
  /** `null` when there is nothing left to study. */
  current: StudyCard | null;
  /** Cards left, including the current one. */
  remaining: number;
  /** Whether there is another card to jump to. */
  canSkip: boolean;
}

export type StudyError = "card-not-found" | "sibling-held";

/** `"new"` before the first rating; `"today"` when it is already due. */
export type NextReview = "new" | "today" | LocalDate;

const DIRECTIONS: Direction[] = ["recognise", "recall"];

const isNewWord = (card: Card) => DIRECTIONS.every((direction) => !card.reviews?.[direction]);

/** Whether the other direction was already shown on this day. */
const isHeld = (card: Card, direction: Direction, today: LocalDate) =>
  card.shown?.on === today && card.shown.direction !== direction;

/** The one direction of this word to ask now, if any. With `only` the hold is not read. */
function directionToAsk(card: Card, now: Date, only?: Direction): Direction | undefined {
  if (only) {
    const state = card.reviews?.[only];
    return !state || isDue(state, now) ? only : undefined;
  }
  const open = DIRECTIONS.filter((direction) => !isHeld(card, direction, localDate(now)));
  if (isNewWord(card)) return open[0];

  // Overdue reviews come first, so a new direction never pushes one to a later day.
  const due = open
    .filter((direction) => card.reviews?.[direction] && isDue(card.reviews[direction], now))
    .sort((a, b) => card.reviews![a]!.dueAt.localeCompare(card.reviews![b]!.dueAt))[0];
  return due ?? open.find((direction) => !card.reviews?.[direction]);
}

/**
 * What a session would ask, in order, at most once per word: whatever is due
 * (longest waiting first), then new words up to what is left of today's limit,
 * then short steps not quite due. Covers every deck when `deckId` is left out, and
 * every word, typed or not, when `type` is. With `only`, each word is asked in that
 * direction alone, new words included under the same limit, and the hold is not read.
 */
export function sessionQueue(
  { cards, studyDays, settings }: AppData,
  now: Date,
  deckId?: string,
  type?: WordType,
  only?: Direction,
): StudyCard[] {
  // The limit counts words met today in any deck.
  let newWordsLeft = settings.newWordsPerDay - (studyDays[localDate(now)]?.newWords ?? 0);

  const rank = ({ card, direction }: StudyCard): [number, string] => {
    const state = card.reviews?.[direction];
    if (!state) return [1, card.createdAt];
    const early = state.scheduledDays < 1 && Date.parse(state.dueAt) > now.getTime();
    return [early ? 2 : 0, state.dueAt];
  };

  return cards
    .filter((card) => (!deckId || card.deckId === deckId) && (!type || card.wordTypes.includes(type)))
    .flatMap((card) => {
      const direction = directionToAsk(card, now, only);
      return direction ? [{ card, direction }] : [];
    })
    .sort((a, b) => {
      const [groupA, timeA] = rank(a);
      const [groupB, timeB] = rank(b);
      return groupA - groupB || timeA.localeCompare(timeB);
    })
    .filter(({ card }) => !isNewWord(card) || newWordsLeft-- > 0);
}

function nextReviewOf(card: Card, now: Date): NextReview {
  if (isNewWord(card)) return "new";
  const today = localDate(now);

  const days = DIRECTIONS.map((direction) => {
    const state = card.reviews?.[direction];
    const due = !state || isDue(state, now) ? today : localDate(new Date(state.dueAt));
    return isHeld(card, direction, today) && due === today ? nextLocalDate(now) : due;
  }).sort();
  return days[0] === today ? "today" : days[0];
}

export function studyOperations(store: Store, random: () => number) {
  const findCard = (cardId: string) => store.read().cards.find((card) => card.id === cardId);
  const replaceCard = (cards: Card[], next: Card) => cards.map((card) => (card.id === next.id ? next : card));

  /** The card Skip jumped to. Not saved: it only reorders what is on screen. */
  let jumpedTo: { cardId: string; type?: WordType; only?: Direction } | undefined;

  /** The queue and the card in front: normally the first, unless Skip jumped elsewhere. */
  const session = (deckId?: string, type?: WordType, only?: Direction) => {
    const queue = sessionQueue(store.read(), store.clock.now(), deckId, type, only);
    // A jump belongs to the word type and direction it was made in.
    if (jumpedTo && (jumpedTo.type !== type || jumpedTo.only !== only)) jumpedTo = undefined;
    return { queue, current: queue.find(({ card }) => card.id === jumpedTo?.cardId) ?? queue[0] ?? null };
  };

  return {
    /**
     * Covers every deck when `deckId` is left out, and every word when `type` is.
     * Pass `only` (`"recall"` for typing the hanzi) to ask that direction alone.
     */
    studySession(deckId?: string, type?: WordType, only?: Direction): StudySession {
      const { queue, current } = session(deckId, type, only);
      return { current, remaining: queue.length, canSkip: queue.length > 1 };
    },

    /** Call when the learner leaves the study screen: the next session starts in the normal order. */
    endSession(): void {
      jumpedTo = undefined;
    },

    /** Puts a random other card of the session in front, without rating this one. */
    skipCard(deckId?: string, type?: WordType, only?: Direction): void {
      const { queue, current } = session(deckId, type, only);
      const others = queue.filter((asked) => asked !== current);
      if (others.length === 0) return;
      jumpedTo = { cardId: others[Math.floor(random() * others.length)].card.id, type, only };
      store.changed();
    },

    /** Call when a question is put in front of the learner: it holds the sibling for the day. */
    showCard(cardId: string, direction: Direction): void {
      const today = localDate(store.clock.now());
      const card = findCard(cardId);
      // The first direction shown in a day wins; showing it again writes nothing.
      if (!card || card.shown?.on === today) return;
      const shown = { ...card, shown: { on: today, direction } };
      store.write((data) => ({ ...data, cards: replaceCard(data.cards, shown) }));
    },

    /**
     * Pass `only` (the direction a restricted session is limited to, `"recall"` for typing) when rating
     * from that session: the hold does not apply and the "shown today" marker is left as it was.
     */
    rateCard(cardId: string, direction: Direction, rating: Rating, only?: Direction): Result<Card, StudyError> {
      const now = store.clock.now();
      const today = localDate(now);
      const card = findCard(cardId);
      if (!card) return { ok: false, error: "card-not-found" };
      if (!only && isHeld(card, direction, today)) return { ok: false, error: "sibling-held" };

      const rated: Card = {
        ...card,
        shown: only ? card.shown : { on: today, direction },
        reviews: { ...card.reviews, [direction]: review(card.reviews?.[direction], rating, now) },
      };
      jumpedTo = undefined;
      store.write((data) => {
        const day: StudyDay = data.studyDays[today] ?? { reviews: 0, newWords: 0 };
        return {
          ...data,
          cards: replaceCard(data.cards, rated),
          studyDays: {
            ...data.studyDays,
            [today]: { reviews: day.reviews + 1, newWords: day.newWords + (isNewWord(card) ? 1 : 0) },
          },
        };
      });
      return { ok: true, value: rated };
    },

    /** For each card of a deck, the first day either direction can be asked again. */
    nextReviews(deckId: string): Map<string, NextReview> {
      const now = store.clock.now();
      const cards = store.read().cards.filter((card) => card.deckId === deckId);
      return new Map(cards.map((card) => [card.id, nextReviewOf(card, now)]));
    },

    nextReview(cardId: string): NextReview {
      const card = findCard(cardId);
      return card ? nextReviewOf(card, store.clock.now()) : "new";
    },

    studyActivity(): Record<LocalDate, StudyDay> {
      return store.read().studyDays;
    },
  };
}
