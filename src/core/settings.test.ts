import { describe, expect, it } from "vitest";
import { createApp, type App } from "./app";
import { memoryStorage } from "./storage";
import { expectOk, fakeClock } from "./testing";

function setup() {
  const storage = memoryStorage();
  const clock = fakeClock("2026-03-01T09:00:00");
  const app = createApp({ storage, clock });
  const deckId = expectOk(app.createDeck("HSK 1")).id;
  const addMany = (count: number, deck = deckId, prefix = "字") => {
    for (let i = 0; i < count; i++) expectOk(app.addCard(deck, { hanzi: `${prefix}${i}`, meaning: "nghĩa" }));
  };
  const reload = () => createApp({ storage, clock });
  return { app, clock, storage, deckId, addMany, reload };
}

/** Rates cards Easy until the session is empty; returns how many were asked. */
function finish(app: App, deckId?: string) {
  let asked = 0;
  for (let current = app.studySession(deckId).current; current; current = app.studySession(deckId).current) {
    app.showCard(current.card.id, current.direction);
    expectOk(app.rateCard(current.card.id, current.direction, "easy"));
    asked++;
  }
  return asked;
}

describe("the daily new-word limit", () => {
  it("is 10 words across all decks by default", () => {
    const { app, addMany, deckId } = setup();
    const otherId = expectOk(app.createDeck("Du lịch")).id;
    addMany(7);
    addMany(7, otherId, "词");

    expect(app.studySession().remaining).toBe(10);
    expect(app.studySession(deckId).remaining).toBe(7);
    expect(finish(app)).toBe(10);
    expect(app.studySession(otherId).remaining).toBe(0);
    expect(app.listDecks()).toMatchObject([{ dueCount: 0 }, { dueCount: 0 }]);
  });
});

describe("the day's new-word count", () => {
  it("is kept when a session is left and started again, and starts over the next day", () => {
    const { app, addMany, reload, clock } = setup();
    addMany(25);
    for (let i = 0; i < 4; i++) {
      const { card, direction } = app.studySession().current!;
      expectOk(app.rateCard(card.id, direction, "easy"));
    }

    expect(reload().studySession().remaining).toBe(6);
    expect(finish(reload())).toBe(6);

    clock.set("2026-03-02T00:01:00");
    // The 10 words met yesterday, now in their other direction, plus 10 new ones.
    expect(reload().studySession().remaining).toBe(20);
  });

  it("never holds back due reviews", () => {
    const { app, addMany, clock } = setup();
    addMany(10);
    finish(app);
    clock.set("2027-03-01T09:00:00");
    addMany(12, undefined, "新");

    expect(app.studySession().remaining).toBe(20);
  });
});

describe("changing the limit", () => {
  it("applies at once and survives a reload", () => {
    const { app, addMany, reload } = setup();
    addMany(30);
    expect(app.newWordsPerDay()).toBe(10);

    expectOk(app.setNewWordsPerDay(25));

    expect(reload().newWordsPerDay()).toBe(25);
    expect(reload().studySession().remaining).toBe(25);
  });

  it("below what was already met today leaves no more new words", () => {
    const { app, addMany } = setup();
    addMany(30);
    finish(app);

    expectOk(app.setNewWordsPerDay(3));

    expect(app.studySession().remaining).toBe(0);
  });

  it("accepts only a whole number from 0 up", () => {
    const { app, addMany } = setup();
    addMany(3);

    for (const bad of [-1, 2.5, Number.NaN]) {
      expect(app.setNewWordsPerDay(bad)).toEqual({ ok: false, error: "limit-invalid" });
    }
    expect(app.newWordsPerDay()).toBe(10);

    expectOk(app.setNewWordsPerDay(0));
    expect(app.studySession().remaining).toBe(0);
  });
});
