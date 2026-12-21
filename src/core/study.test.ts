import { describe, expect, it } from "vitest";
import { createApp, type App } from "./app";
import { memoryStorage } from "./storage";
import { expectOk, fakeClock } from "./testing";
import type { WordType } from "./types";

const MINUTE = 60_000;

function setup() {
  const storage = memoryStorage();
  const clock = fakeClock("2026-03-01T09:00:00");
  const app = createApp({ storage, clock });
  const deckId = expectOk(app.createDeck("HSK 1")).id;
  const add = (hanzi: string, meaning: string, deck = deckId) => expectOk(app.addCard(deck, { hanzi, meaning }));
  const reload = () => createApp({ storage, clock });
  return { app, clock, storage, deckId, add, reload };
}

/** What the screen does with the card in front of the learner. */
function answer(app: App, rating: "again" | "hard" | "good" | "easy", deckId?: string) {
  const { current } = app.studySession(deckId);
  if (!current) throw new Error("Nothing to study");
  app.showCard(current.card.id, current.direction);
  expectOk(app.rateCard(current.card.id, current.direction, rating));
  return current;
}

const front = (app: App, deckId?: string) => {
  const { current } = app.studySession(deckId);
  return current && { hanzi: current.card.hanzi, direction: current.direction };
};

describe("a study session", () => {
  it("starts a new word from hanzi to meaning, counting words not directions", () => {
    const { app, add } = setup();
    add("书", "sách");
    add("水", "nước");

    expect(front(app)).toEqual({ hanzi: "书", direction: "recognise" });
    expect(app.studySession().remaining).toBe(2);
  });

  it("can be limited to one deck", () => {
    const { app, add, deckId } = setup();
    const otherId = expectOk(app.createDeck("Du lịch")).id;
    add("书", "sách");
    add("水", "nước", otherId);

    expect(front(app, otherId)).toEqual({ hanzi: "水", direction: "recognise" });
    expect(app.studySession(otherId).remaining).toBe(1);
    expect(app.studySession(deckId).remaining).toBe(1);
    expect(app.studySession().remaining).toBe(2);
  });

  it("drops a word answered Good once, after it has come back for its second step", () => {
    const { app, add, clock } = setup();
    add("书", "sách");
    add("水", "nước");

    answer(app, "good");

    expect(front(app)).toEqual({ hanzi: "水", direction: "recognise" });
    expect(app.studySession().remaining).toBe(2);

    clock.advance(10 * MINUTE);
    expect(front(app)).toEqual({ hanzi: "书", direction: "recognise" });

    answer(app, "good");
    expect(app.studySession().remaining).toBe(1);
  });

  it("brings a forgotten card back", () => {
    const { app, add, clock } = setup();
    add("书", "sách");

    answer(app, "again");

    expect(front(app)).toEqual({ hanzi: "书", direction: "recognise" });
    clock.advance(MINUTE);
    expect(front(app)).toEqual({ hanzi: "书", direction: "recognise" });
  });

  it("keeps the ratings given when the learner leaves", () => {
    const { app, add, reload } = setup();
    add("书", "sách");
    add("水", "nước");

    answer(app, "easy");

    expect(front(reload())).toEqual({ hanzi: "水", direction: "recognise" });
    expect(reload().studySession().remaining).toBe(1);
  });
});

describe("the two directions of a word", () => {
  it("asks meaning to hanzi on a later day than hanzi to meaning", () => {
    const { app, add, clock } = setup();
    add("书", "sách");
    answer(app, "easy");
    expect(app.studySession().remaining).toBe(0);

    clock.set("2026-03-02T00:05:00");

    expect(front(app)).toEqual({ hanzi: "书", direction: "recall" });
  });

  it("asks an overdue review before the direction never studied", () => {
    const { app, add, clock } = setup();
    add("书", "sách");
    answer(app, "again");
    clock.set("2026-03-02T09:00:00");

    expect(front(app)).toEqual({ hanzi: "书", direction: "recognise" });
  });

  it("holds the other direction once one has been shown, even without a rating", () => {
    const { app, add, clock } = setup();
    const card = add("书", "sách");
    answer(app, "easy");
    clock.set("2026-03-02T09:00:00");
    app.showCard(card.id, "recall");

    expect(app.rateCard(card.id, "recognise", "good")).toEqual({ ok: false, error: "sibling-held" });

    expectOk(app.rateCard(card.id, "recall", "easy"));
    expect(app.studySession().remaining).toBe(0);
  });

  it("holds the other direction even when it is due", () => {
    const { app, add, clock } = setup();
    add("书", "sách");
    answer(app, "easy");
    clock.set("2026-03-02T09:00:00");
    answer(app, "easy");

    // Far enough ahead that both directions are overdue.
    clock.set("2027-03-01T09:00:00");
    expect(app.studySession().remaining).toBe(1);
    const first = answer(app, "easy").direction;
    expect(app.studySession().remaining).toBe(0);

    clock.set("2027-03-02T09:00:00");
    expect(front(app)?.direction).not.toBe(first);
    expect(app.studySession().remaining).toBe(1);
  });

  it("schedules each direction separately", () => {
    const { app, add, clock } = setup();
    add("书", "sách");
    answer(app, "easy");
    clock.set("2026-03-02T09:00:00");
    answer(app, "again");
    clock.advance(MINUTE);
    answer(app, "good");
    clock.advance(10 * MINUTE);
    answer(app, "good");

    // The forgotten direction returns the next day; the easy one is still weeks away.
    clock.set("2026-03-03T23:00:00");

    expect(front(app)).toEqual({ hanzi: "书", direction: "recall" });
  });
});

describe("when a card comes back", () => {
  it("is never for a new word, today while still being learnt, later once known", () => {
    const { app, add, clock } = setup();
    const card = add("书", "sách");
    expect(app.nextReview(card.id)).toBe("new");

    answer(app, "again");
    expect(app.nextReview(card.id)).toBe("today");

    clock.advance(MINUTE);
    answer(app, "easy");
    // Recall has not been asked yet and only waits because of the sibling rule.
    expect(app.nextReview(card.id)).toBe("2026-03-02");
  });

  it("is a date further off for Easy than for Hard", () => {
    const dates = (["hard", "easy"] as const).map((rating) => {
      const { app, add, clock } = setup();
      const card = add("书", "sách");
      answer(app, "easy");
      clock.set("2026-03-02T09:00:00");
      answer(app, "easy");
      clock.set("2027-03-01T09:00:00");
      answer(app, rating);
      clock.set("2027-03-02T09:00:00");
      answer(app, rating);
      return app.nextReview(card.id);
    });

    expect(dates[0] < dates[1]).toBe(true);
  });

  it("is due from the start of that local day, whatever the hour of the last review", () => {
    const { app, add, clock } = setup();
    const card = add("书", "sách");
    clock.set("2026-03-01T23:30:00");
    answer(app, "easy");
    clock.set("2026-03-02T23:30:00");
    answer(app, "easy");
    const next = app.nextReview(card.id);

    clock.set(`${next}T00:01:00`);

    expect(app.studySession().remaining).toBe(1);
    expect(app.nextReview(card.id)).toBe("today");
  });
});

describe("deck due counts", () => {
  it("counts the cards a session of that deck would ask", () => {
    const { app, add, deckId } = setup();
    add("书", "sách");
    add("水", "nước");
    expect(app.listDecks()).toMatchObject([{ dueCount: 2 }]);

    answer(app, "easy");

    expect(app.getDeck(deckId)?.dueCount).toBe(1);
  });
});

describe("previously saved data", () => {
  it("with no review state loads and can be studied", () => {
    const storage = memoryStorage();
    storage.save({
      decks: [{ id: "d", name: "HSK 1", createdAt: "2026-02-01T00:00:00.000Z" }],
      cards: [
        {
          id: "c",
          deckId: "d",
          hanzi: "书",
          meaning: "sách",
          pinyin: "shū",
          hanViet: "",
          example: "",
          createdAt: "2026-02-01T00:00:00.000Z",
        },
      ],
    } as unknown as Parameters<typeof storage.save>[0]);
    const app = createApp({ storage, clock: fakeClock() });

    expect(app.nextReview("c")).toBe("new");
    expect(app.listDecks()).toMatchObject([{ wordCount: 1, dueCount: 1 }]);
    answer(app, "good");
  });

  it("from v1 loads with no word types, drops Hán Việt and keeps history through an edit", () => {
    const storage = memoryStorage();
    const card = {
      id: "c",
      deckId: "d",
      hanzi: "书",
      meaning: "sách",
      pinyin: "shū",
      hanViet: "thư",
      example: "",
      createdAt: "2026-02-01T00:00:00.000Z",
      shown: { on: "2026-02-01", direction: "recognise" },
    };
    storage.save({ decks: [{ id: "d", name: "HSK 1", createdAt: card.createdAt }], cards: [card] } as unknown as Parameters<
      typeof storage.save
    >[0]);
    const app = createApp({ storage, clock: fakeClock() });
    const { hanViet, ...kept } = card;

    expect(app.listCards("d")).toEqual([{ ...kept, wordTypes: [] }]);
    const updated = expectOk(app.updateCard("c", { hanzi: "书", meaning: "quyển sách", pinyin: "shū" }));
    expect(updated).toEqual({ ...kept, meaning: "quyển sách", wordTypes: [] });
    expect(JSON.stringify(storage.load())).not.toContain(hanViet);
  });
});

describe("study activity", () => {
  it("records reviews and newly met words under the learner's local date", () => {
    const { app, add, clock, reload } = setup();
    add("书", "sách");
    clock.set("2026-03-01T23:59:00");
    answer(app, "again");
    clock.set("2026-03-02T00:01:00");
    answer(app, "easy");
    add("水", "nước");
    answer(app, "easy");

    expect(reload().studyActivity()).toEqual({
      "2026-03-01": { reviews: 1, newWords: 1 },
      "2026-03-02": { reviews: 2, newWords: 1 },
    });
  });
});

describe("studying one word type", () => {
  function typed() {
    const context = setup();
    const { app, deckId } = context;
    const otherId = expectOk(app.createDeck("Du lịch")).id;
    const addTyped = (hanzi: string, wordTypes: WordType[], deck = deckId) =>
      expectOk(app.addCard(deck, { hanzi, meaning: hanzi, wordTypes }));
    addTyped("书", ["n"]);
    addTyped("学习", ["n", "v"]);
    addTyped("好", []);
    addTyped("走", ["v"], otherId);
    /** Every word a session would ask, answering each Easy. */
    const studyAll = (deck?: string, type?: WordType) => {
      const asked: string[] = [];
      for (let { current } = app.studySession(deck, type); current; { current } = app.studySession(deck, type)) {
        asked.push(current.card.hanzi);
        expectOk(app.rateCard(current.card.id, current.direction, "easy"));
      }
      return asked;
    };
    return { ...context, otherId, studyAll };
  }

  it("asks only that type, within one deck", () => {
    const { app, deckId, studyAll } = typed();

    expect(app.studySession(deckId, "v").remaining).toBe(1);
    expect(studyAll(deckId, "v")).toEqual(["学习"]);
  });

  it("asks a word under each of its types, in every deck when none is named", () => {
    expect(typed().studyAll(undefined, "n")).toEqual(["书", "学习"]);
    expect(typed().studyAll(undefined, "v")).toEqual(["学习", "走"]);
  });

  it("includes a word without a type only when no type is chosen", () => {
    expect(typed().studyAll(undefined, "other")).toEqual([]);
    expect(typed().studyAll()).toEqual(["书", "学习", "好", "走"]);
  });

  it("shares the daily new-word limit with every other session", () => {
    const { app, otherId, studyAll } = typed();
    expectOk(app.setNewWordsPerDay(2));

    expect(studyAll(undefined, "n")).toEqual(["书", "学习"]);

    expect(app.studySession(otherId, "v").remaining).toBe(0);
    expect(app.studySession().remaining).toBe(0);
  });

  it("holds the other direction of a word shown in any session", () => {
    const { app, studyAll } = typed();
    studyAll(undefined, "v");

    expect(app.studySession(undefined, "n").current?.card.hanzi).toBe("书");
    expect(app.studySession(undefined, "v").remaining).toBe(0);
  });
});

describe("a session limited to recall", () => {
  /** Met as hanzi to meaning on day one; its recall side is asked from the next day. */
  function met(...words: [string, string, WordType[]?][]) {
    const context = setup();
    for (const [hanzi, meaning, wordTypes] of words) {
      expectOk(context.app.addCard(context.deckId, { hanzi, meaning, wordTypes }));
    }
    for (let i = 0; i < words.length; i++) answer(context.app, "easy");
    context.clock.set("2026-03-02T09:00:00");
    return context;
  }
  const recallFront = (app: App, deckId?: string, type?: WordType) => {
    const { current } = app.studySession(deckId, type, "recall");
    return current && { hanzi: current.card.hanzi, direction: current.direction };
  };

  it("asks only meaning to hanzi, and never a word not yet met", () => {
    const { app, add } = met(["书", "sách"]);
    add("水", "nước");

    expect(app.studySession().remaining).toBe(2);
    expect(recallFront(app)).toEqual({ hanzi: "书", direction: "recall" });
    expect(app.studySession(undefined, undefined, "recall").remaining).toBe(1);
  });

  it("is empty on the first day, when every word is new", () => {
    const { app, add } = setup();
    add("书", "sách");

    expect(app.studySession(undefined, undefined, "recall")).toEqual({ current: null, remaining: 0, canSkip: false });
  });

  it("reaches a due recall card even when its recognise side is due earlier", () => {
    const { app, add, clock } = setup();
    add("书", "sách");
    answer(app, "again");
    clock.set("2026-03-02T09:00:00");

    expect(front(app)).toEqual({ hanzi: "书", direction: "recognise" });
    expect(recallFront(app)).toEqual({ hanzi: "书", direction: "recall" });
  });

  it("holds recall for a day once the recognise side was shown", () => {
    const { app, add, clock } = setup();
    add("书", "sách");
    answer(app, "again");
    clock.set("2026-03-02T09:00:00");
    answer(app, "easy");

    expect(app.studySession(undefined, undefined, "recall").remaining).toBe(0);
  });

  it("applies the deck and word type filters", () => {
    const { app, deckId } = met(["书", "sách", ["n"]], ["走", "đi", ["v"]]);
    const otherId = expectOk(app.createDeck("Du lịch")).id;

    expect(recallFront(app, deckId, "v")?.hanzi).toBe("走");
    expect(app.studySession(deckId, "v", "recall").remaining).toBe(1);
    expect(app.studySession(otherId, undefined, "recall").remaining).toBe(0);
    expect(app.studySession(undefined, "other", "recall").remaining).toBe(0);
  });

  it("counts remaining and skip only over recall cards", () => {
    const { app, add } = met(["书", "sách"]);
    add("水", "nước");

    expect(app.studySession(undefined, undefined, "recall").canSkip).toBe(false);
    const { app: two } = met(["书", "sách"], ["走", "đi"]);
    expect(two.studySession(undefined, undefined, "recall")).toMatchObject({ remaining: 2, canSkip: true });
  });

  it("skips only to another recall card", () => {
    const { app, add } = met(["书", "sách"], ["走", "đi"]);
    add("水", "nước");

    for (let i = 0; i < 10; i++) {
      const before = recallFront(app)?.hanzi;
      app.skipCard(undefined, undefined, "recall");
      const now = recallFront(app);
      expect(now?.direction).toBe("recall");
      expect(now?.hanzi).not.toBe("水");
      expect(now?.hanzi).not.toBe(before);
    }
  });

  it("rates a forgotten card on the recall side only, counting for today and the streak", () => {
    const { app } = met(["书", "sách"]);
    const { card } = app.studySession(undefined, undefined, "recall").current!;
    const recognise = card.reviews!.recognise;
    expect(app.dailyStreak()).toBe(1);
    app.showCard(card.id, "recall");

    const rated = expectOk(app.rateCard(card.id, "recall", "again"));

    expect(rated.reviews!.recognise).toEqual(recognise);
    expect(rated.reviews!.recall?.reps).toBe(1);
    expect(app.studyActivity()["2026-03-02"]).toEqual({ reviews: 1, newWords: 0 });
    expect(app.dailyStreak()).toBe(2);
  });

  it("does not ask a forgotten card again in the same session", () => {
    const { app } = met(["书", "sách"]);
    const { card } = app.studySession(undefined, undefined, "recall").current!;
    app.showCard(card.id, "recall");
    expectOk(app.rateCard(card.id, "recall", "again"));

    expect(app.studySession(undefined, undefined, "recall").remaining).toBe(0);
  });
});
