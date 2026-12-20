export interface Deck {
  id: string;
  name: string;
  createdAt: string;
}

/** In the order they are listed wherever types are shown. */
export const WORD_TYPES = ["n", "v", "adj", "adv", "mw", "pron", "prep", "conj", "idiom", "other"] as const;

export type WordType = (typeof WORD_TYPES)[number];

export const isWordType = (value: unknown): value is WordType => WORD_TYPES.includes(value as WordType);

export interface Card {
  id: string;
  deckId: string;
  hanzi: string;
  meaning: string;
  pinyin: string;
  /** Empty when not recorded. */
  wordTypes: WordType[];
  /** Empty string when not recorded. */
  example: string;
  createdAt: string;
  /** Absent until the first rating. */
  reviews?: Partial<Record<Direction, ReviewState>>;
  /** The direction last shown; it holds the other one back for that day. */
  shown?: { on: LocalDate; direction: Direction };
}

/** `recognise`: hanzi to meaning. `recall`: meaning to hanzi. */
export type Direction = "recognise" | "recall";

/** A calendar day in the learner's local time, as `YYYY-MM-DD`. */
export type LocalDate = string;

/** The scheduler's memory of one direction of a card, with times as ISO strings. */
export interface ReviewState {
  dueAt: string;
  lastReviewAt: string | null;
  stability: number;
  difficulty: number;
  state: 0 | 1 | 2 | 3;
  scheduleStatus: "new" | "learning" | "review";
  scheduledDays: number;
  learningStep: number;
  reps: number;
  lapses: number;
}

export interface StudyDay {
  reviews: number;
  /** Words rated for the first time that day. */
  newWords: number;
}

export interface Settings {
  newWordsPerDay: number;
}

export interface Streak {
  /** Days studied in the run that ended on `lastDay`. */
  length: number;
  lastDay: LocalDate;
  /**
   * The first day after `lastDay` with something to study: missing it breaks
   * the streak. `null` when there is no such day.
   */
  dueOn: LocalDate | null;
}

/** Everything the app persists. */
export interface AppData {
  decks: Deck[];
  cards: Card[];
  studyDays: Record<LocalDate, StudyDay>;
  settings: Settings;
  /** `null` until the first review. */
  streak: Streak | null;
}

export function emptyData(): AppData {
  return { decks: [], cards: [], studyDays: {}, settings: { newWordsPerDay: 10 }, streak: null };
}
