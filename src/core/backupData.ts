import { isWordType, type AppData, type Card, type Deck, type ReviewState, type Streak, type StudyDay } from "./types";

/** Whether `value`, read from a file, is complete and consistent app data. */
export function isAppData(value: unknown): value is AppData {
  if (!isRecord(value)) return false;
  const { decks, cards, studyDays, settings, streak } = value;
  if (!isListOf(decks, isDeck) || !isListOf(cards, isCard)) return false;

  const deckIds = new Set(decks.map((deck) => deck.id));
  return (
    deckIds.size === decks.length &&
    new Set(cards.map((card) => card.id)).size === cards.length &&
    new Set(cards.map((card) => JSON.stringify([card.deckId, card.hanzi]))).size === cards.length &&
    cards.every((card) => deckIds.has(card.deckId)) &&
    isRecord(studyDays) &&
    Object.entries(studyDays).every(([date, day]) => isDate(date) && isStudyDay(day)) &&
    isRecord(settings) &&
    isCount(settings.newWordsPerDay) &&
    (streak === null || isStreak(streak))
  );
}

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const isTime = (value: unknown) => typeof value === "string" && !Number.isNaN(Date.parse(value));

const isListOf = <T>(value: unknown, isItem: (item: unknown) => item is T): value is T[] =>
  Array.isArray(value) && value.every(isItem);

const isText = (value: unknown) => typeof value === "string";
const isFilled = (value: unknown) => typeof value === "string" && value.trim() !== "";
const isDate = (value: unknown) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && isTime(value);
const isCount = (value: unknown) => Number.isInteger(value) && (value as number) >= 0;
const isBetween = (value: unknown, min: number, max: number) =>
  typeof value === "number" && value >= min && value <= max;
const isDirection = (value: unknown) => value === "recognise" || value === "recall";

const isDeck = (value: unknown): value is Deck =>
  isRecord(value) && isFilled(value.id) && isFilled(value.name) && isTime(value.createdAt);

const isCard = (value: unknown): value is Card =>
  isRecord(value) &&
  [value.id, value.deckId, value.hanzi, value.meaning].every(isFilled) &&
  [value.pinyin, value.example].every(isText) &&
  // Absent in files from v1.
  (value.wordTypes === undefined || isListOf(value.wordTypes, isWordType)) &&
  isTime(value.createdAt) &&
  (value.reviews === undefined ||
    (isRecord(value.reviews) &&
      Object.entries(value.reviews).every(([direction, state]) => isDirection(direction) && isReviewState(state)))) &&
  (value.shown === undefined ||
    (isRecord(value.shown) && isDate(value.shown.on) && isDirection(value.shown.direction)));

/** The ranges are the scheduler's own; outside them the next rating would fail or be nonsense. */
const isReviewState = (value: unknown): value is ReviewState =>
  isRecord(value) &&
  isTime(value.dueAt) &&
  (value.lastReviewAt === null || isTime(value.lastReviewAt)) &&
  isBetween(value.stability, 0.001, Number.MAX_VALUE) &&
  isBetween(value.difficulty, 1, 10) &&
  [0, 1, 2, 3].includes(value.state as number) &&
  ["new", "learning", "review"].includes(value.scheduleStatus as string) &&
  isBetween(value.scheduledDays, 0, Number.MAX_VALUE) &&
  [value.learningStep, value.reps, value.lapses].every(isCount);

const isStudyDay = (value: unknown): value is StudyDay =>
  isRecord(value) && isCount(value.reviews) && isCount(value.newWords);

const isStreak = (value: unknown): value is Streak =>
  isRecord(value) &&
  isCount(value.length) &&
  isDate(value.lastDay) &&
  (value.dueOn === null || isDate(value.dueOn));
