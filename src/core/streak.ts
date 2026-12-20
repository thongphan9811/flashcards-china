import { endOfLocalDate, localDate, nextLocalDate, previousLocalDate } from "./localDate";
import type { Store } from "./store";
import { sessionQueue } from "./study";
import type { AppData, LocalDate, Streak } from "./types";

const isAlive = (streak: Streak, today: LocalDate) => streak.dueOn === null || today <= streak.dueOn;

/**
 * The first day from `from` on with something to study, if the data stays as it
 * is. Once there is something, there is on every later day until a write.
 */
function firstDayWithSomething(data: AppData, from: LocalDate): LocalDate | null {
  // Time alone only changes the queue when a review falls due.
  const dueDays = data.cards
    .flatMap((card) => Object.values(card.reviews ?? {}))
    .map((state) => localDate(new Date(state.dueAt)))
    .filter((day) => day > from)
    .sort();
  return [from, ...dueDays].find((day) => sessionQueue(data, endOfLocalDate(day)).length > 0) ?? null;
}

/**
 * Brings the streak up to date with data that is about to be saved. Whether a
 * day had something to study is settled here, while the data for it still exists:
 * it cannot be worked out from cards that were edited or deleted afterwards.
 */
export function trackStreak(data: AppData, now: Date): AppData {
  const today = localDate(now);
  let { streak } = data;

  // `>` and not `!==`: travelling west can put today before the last day studied.
  if (data.studyDays[today]?.reviews && (!streak || today > streak.lastDay)) {
    const length = streak && isAlive(streak, today) ? streak.length + 1 : 1;
    streak = { length, lastDay: today, dueOn: null };
  }
  // A missed day is final: later adds or deletes must not revive the streak.
  if (!streak || !isAlive(streak, today)) return data;

  const from = streak.lastDay >= today ? nextLocalDate(now) : today;
  return { ...data, streak: { ...streak, dueOn: firstDayWithSomething(data, from) } };
}

/** For data saved before the streak was recorded: every day counts as one to study. */
export function streakFromStudyDays(studyDays: AppData["studyDays"]): Streak | null {
  const studied = (day: LocalDate) => Boolean(studyDays[day]?.reviews);
  const lastDay = Object.keys(studyDays).filter(studied).sort().at(-1);
  if (!lastDay) return null;

  let length = 1;
  for (let day = previousLocalDate(lastDay); studied(day); day = previousLocalDate(day)) length++;
  return { length, lastDay, dueOn: nextLocalDate(endOfLocalDate(lastDay)) };
}

export function streakOperations(store: Store) {
  return {
    /** Days in a row studied, up to today; 0 once a day has been missed. */
    dailyStreak(): number {
      const { streak } = store.read();
      return streak && isAlive(streak, localDate(store.clock.now())) ? streak.length : 0;
    },
  };
}
