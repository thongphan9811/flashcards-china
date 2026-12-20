import { describe, expect, it } from "vitest";
import { createApp } from "./app";
import { memoryStorage } from "./storage";
import { expectOk, fakeClock } from "./testing";

function setup(...words: string[]) {
  const storage = memoryStorage();
  const clock = fakeClock("2026-03-01T09:00:00");
  let roll = 0;
  const app = createApp({ storage, clock, random: () => roll });
  const deckId = expectOk(app.createDeck("HSK 1")).id;
  for (const hanzi of words) {
    expectOk(app.addCard(deckId, { hanzi, meaning: `nghĩa ${hanzi}` }));
    clock.advance(1000);
  }
  return {
    app,
    clock,
    deckId,
    /** The next value the source of randomness returns, in [0, 1). */
    setRoll: (value: number) => {
      roll = value;
    },
    front: () => app.studySession().current?.card.hanzi,
    /** What the screen does with the card in front of the learner. */
    answer(rating: "again" | "easy") {
      const { card, direction } = app.studySession().current!;
      app.showCard(card.id, direction);
      expectOk(app.rateCard(card.id, direction, rating));
    },
  };
}

describe("skipping a card", () => {
  it("shows another card of the session, picked at random", () => {
    for (const [roll, expected] of [
      [0, "水"],
      [0.99, "火"],
    ] as const) {
      const { app, front, setRoll } = setup("书", "水", "火");
      setRoll(roll);

      app.skipCard();

      expect(front()).toBe(expected);
      expect(app.studySession().remaining).toBe(3);
    }
  });

  it("brings the skipped card back once the other has been answered", () => {
    const { app, front, answer } = setup("书", "水", "火");

    app.skipCard();
    // "Again" keeps 水 in the session, so only the end of the jump can bring 书 back.
    answer("again");

    expect(front()).toBe("书");
  });

  it("changes neither schedule, streak nor the day's counts", () => {
    const { app, deckId, clock, answer } = setup("书", "水");
    answer("easy");
    clock.set("2026-03-02T09:00:00");
    const before = () => ({
      next: [...app.nextReviews(deckId).values()],
      activity: app.studyActivity(),
      streak: app.dailyStreak(),
      remaining: app.studySession().remaining,
    });
    const was = before();

    app.skipCard();

    expect(before()).toEqual(was);
  });

  it("does nothing when only one card is left", () => {
    const { app, front } = setup("书");
    let changes = 0;
    app.subscribe(() => changes++);

    app.skipCard();

    expect(front()).toBe("书");
    expect(changes).toBe(0);
  });

  it("is forgotten when the learner leaves the session", () => {
    const { app, front } = setup("书", "水");
    app.skipCard();

    app.endSession();

    expect(front()).toBe("书");
  });
});

describe("skipping in a session of one word type", () => {
  it("jumps only between words of that type", () => {
    const { app, deckId, setRoll } = setup();
    for (const [hanzi, type] of [["书", "n"], ["看", "v"], ["水", "n"]] as const) {
      expectOk(app.addCard(deckId, { hanzi, meaning: hanzi, wordTypes: [type] }));
    }

    setRoll(0);
    app.skipCard(undefined, "n");

    expect(app.studySession(undefined, "n").current?.card.hanzi).toBe("水");
    expect(app.studySession(undefined, "n").remaining).toBe(2);
  });
});

describe("changing the word type after skipping", () => {
  it("returns to the normal order, also after switching back", () => {
    const { app, deckId, setRoll, clock } = setup();
    for (const hanzi of ["书", "水"]) {
      expectOk(app.addCard(deckId, { hanzi, meaning: hanzi, wordTypes: ["n"] }));
      clock.advance(1000);
    }
    const front = (type?: "n" | "v") => app.studySession(undefined, type).current?.card.hanzi;
    setRoll(0);
    app.skipCard();
    expect(front()).toBe("水");

    expect(front("n")).toBe("书");
    expect(front()).toBe("书");
  });
});
