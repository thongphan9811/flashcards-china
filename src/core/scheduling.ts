import {
  dateChrono,
  defaultLearningSteps,
  defaultRelearningSteps,
  defineScheduler,
  Rating as FsrsRating,
} from "ts-fsrs";
import {
  schedulerDesiredRetentionMiddleware,
  schedulerLearningStepsMiddleware,
  schedulerMaximumIntervalMiddleware,
  schedulerMonotonicIntervalMiddleware,
  schedulerScheduledDaysMiddleware,
  schedulerStatsMiddleware,
} from "ts-fsrs/middlewares";
import { FSRS6_DEFAULT_WEIGHTS, FSRS6Model } from "ts-fsrs/models/fsrs-6";
import { localDate } from "./localDate";
import type { ReviewState } from "./types";

export type Rating = "again" | "hard" | "good" | "easy";

const grades = {
  again: FsrsRating.Again,
  hard: FsrsRating.Hard,
  good: FsrsRating.Good,
  easy: FsrsRating.Easy,
} as const;

// Built by hand because the library's `DefaultScheduler()` preset is async.
const scheduler = defineScheduler({ model: FSRS6Model, chrono: dateChrono })
  .use(schedulerDesiredRetentionMiddleware)
  .use(schedulerStatsMiddleware)
  .use(schedulerScheduledDaysMiddleware)
  .use(schedulerLearningStepsMiddleware)
  .use(schedulerMaximumIntervalMiddleware)
  .use(schedulerMonotonicIntervalMiddleware)
  .create({
    config: {
      weights: [...FSRS6_DEFAULT_WEIGHTS],
      desiredRetention: 0.9,
      enableShortTerm: true,
      numRelearningSteps: defaultRelearningSteps.length,
      learningSteps: [...defaultLearningSteps],
      relearningSteps: [...defaultRelearningSteps],
      maximumInterval: 36_500,
    },
  });

/** The state after rating; `previous` is absent for a direction never studied. */
export function review(previous: ReviewState | undefined, rating: Rating, now: Date): ReviewState {
  const card = previous
    ? {
        ...previous,
        dueAt: new Date(previous.dueAt),
        lastReviewAt: previous.lastReviewAt ? new Date(previous.lastReviewAt) : null,
      }
    : scheduler.newCard({ now });
  const next = scheduler.review({ card, grade: grades[rating], now }).card;
  return { ...next, dueAt: next.dueAt.toISOString(), lastReviewAt: next.lastReviewAt?.toISOString() ?? null };
}

/** A card still on a short step may be asked this much early, so a session can finish it. */
const LEARN_AHEAD_MS = 20 * 60_000;

/** Intervals of a day or more fall due at the start of the local day; short steps at their time. */
export function isDue(state: ReviewState, now: Date): boolean {
  if (state.scheduledDays >= 1) return localDate(new Date(state.dueAt)) <= localDate(now);
  return Date.parse(state.dueAt) <= now.getTime() + LEARN_AHEAD_MS;
}
