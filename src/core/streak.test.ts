import { describe, expect, it } from "vitest";
import { createApp, type App } from "./app";
import { memoryStorage } from "./storage";
import { expectOk, fakeClock } from "./testing";

function setup() {
  const storage = memoryStorage();
  const clock = fakeClock("2026-03-01T09:00:00");
  const app = createApp({ storage, clock });
  const deckId = expectOk(app.createDeck("HSK 1")).id;
  const add = (hanzi: string) => expectOk(app.addCard(deckId, { hanzi, meaning: "nghĩa" }));
  const reload = () => createApp({ storage, clock });
  return { app, clock, storage, deckId, add, reload };
}

function answer(app: App, rating: "again" | "easy" = "easy") {
  const { current } = app.studySession();
  if (!current) throw new Error("Nothing to study");
  app.showCard(current.card.id, current.direction);
  expectOk(app.rateCard(current.card.id, current.direction, rating));
}

/** Enough new words that there is something to study every day for weeks. */
function setupWithPlenty() {
  const world = setup();
  for (let i = 0; i < 40; i++) world.add(`字${i}`);
  return world;
}

describe("the daily streak", () => {
  it("is zero before any review, and one day after the first", () => {
    const { app } = setupWithPlenty();
    expect(app.dailyStreak()).toBe(0);

    answer(app, "again");
    expect(app.dailyStreak()).toBe(1);
    answer(app);
    expect(app.dailyStreak()).toBe(1);
  });

  it("grows across local midnight and still shows before today's review", () => {
    const { app, clock, reload } = setupWithPlenty();
    clock.set("2026-03-01T23:59:00");
    answer(app);
    clock.set("2026-03-02T00:01:00");
    expect(app.dailyStreak()).toBe(1);

    answer(app);

    expect(reload().dailyStreak()).toBe(2);
    clock.set("2026-03-03T23:59:00");
    expect(reload().dailyStreak()).toBe(2);
  });

  it("is zero once a day with something to study is missed, then starts again", () => {
    const { app, clock } = setupWithPlenty();
    answer(app);
    clock.set("2026-03-02T09:00:00");
    answer(app);

    clock.set("2026-03-04T00:01:00");
    expect(app.dailyStreak()).toBe(0);

    answer(app);
    expect(app.dailyStreak()).toBe(1);
  });
});

describe("days with nothing to study", () => {
  it("do not break the streak, even when the app is never opened on them", () => {
    const { app, clock, add } = setup();
    add("书");
    answer(app);
    clock.set("2026-03-02T09:00:00");
    answer(app);
    const card = app.studySession().current;
    expect(card).toBeNull();

    // Well past tomorrow, but nothing falls due for days.
    clock.set("2026-03-05T09:00:00");
    expect(app.studySession().remaining).toBe(0);
    expect(app.dailyStreak()).toBe(2);
  });

  it("end on the day a review falls due, and missing that day breaks the streak", () => {
    const { app, clock, add, deckId } = setup();
    add("书");
    answer(app);
    clock.set("2026-03-02T09:00:00");
    answer(app);
    const due = app.nextReview(app.listCards(deckId)[0].id);

    clock.set(`${due}T23:59:00`);
    expect(app.dailyStreak()).toBe(2);
    clock.advance(2 * 60_000);
    expect(app.dailyStreak()).toBe(0);
  });

  it("can follow one another for as long as there are no cards", () => {
    const { app, clock, add, deckId } = setup();
    add("书");
    answer(app);
    expectOk(app.deleteDeck(deckId));

    clock.set("2026-05-01T09:00:00");

    expect(app.dailyStreak()).toBe(1);
  });

  it("include every day while the new-word limit is 0 and nothing is due", () => {
    const { app, clock, add, deckId } = setup();
    add("书");
    answer(app);
    add("水");
    expectOk(app.setNewWordsPerDay(0));
    expectOk(app.deleteCard(app.listCards(deckId)[0].id));

    clock.set("2026-03-10T09:00:00");

    expect(app.dailyStreak()).toBe(1);
  });
});

describe("data changed later", () => {
  it("cannot revive a missed day by removing what was there to study", () => {
    const { app, clock, add, deckId } = setup();
    add("书");
    add("水");
    answer(app);

    clock.set("2026-03-03T09:00:00");
    expectOk(app.deleteDeck(deckId));

    expect(app.dailyStreak()).toBe(0);
  });

  it("does not count days before a word was added", () => {
    const { app, clock, add } = setup();
    add("书");
    answer(app);
    clock.set("2026-03-02T09:00:00");
    answer(app);

    clock.set("2026-03-05T09:00:00");
    add("水");

    expect(app.dailyStreak()).toBe(2);
    clock.set("2026-03-06T00:01:00");
    expect(app.dailyStreak()).toBe(0);
  });

  it("forgives a day emptied before it ended", () => {
    const { app, clock, add, deckId } = setup();
    add("书");
    add("水");
    answer(app);

    clock.set("2026-03-02T09:00:00");
    expectOk(app.deleteDeck(deckId));
    clock.set("2026-03-09T09:00:00");

    expect(app.dailyStreak()).toBe(1);
  });
});

describe("data saved before streaks were recorded", () => {
  it("takes the streak from the days studied", () => {
    const storage = memoryStorage();
    storage.save({
      studyDays: {
        "2026-02-25": { reviews: 1, newWords: 1 },
        "2026-02-27": { reviews: 2, newWords: 0 },
        "2026-02-28": { reviews: 1, newWords: 0 },
      },
    } as unknown as Parameters<typeof storage.save>[0]);
    const clock = fakeClock("2026-03-01T09:00:00");

    expect(createApp({ storage, clock }).dailyStreak()).toBe(2);
    clock.set("2026-03-02T09:00:00");
    expect(createApp({ storage, clock }).dailyStreak()).toBe(0);
  });
});
