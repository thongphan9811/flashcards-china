import { describe, expect, it } from "vitest";
import { createApp, type App } from "./app";
import { memoryStorage } from "./storage";
import { expectOk, fakeClock } from "./testing";
import type { Card } from "./types";

function device(start = "2026-03-01T09:00:00") {
  const storage = memoryStorage();
  const clock = fakeClock(start);
  const app = createApp({ storage, clock });
  return { app, clock, storage };
}

/** A device with two decks, review states, a changed limit and a two-day streak. */
function usedDevice() {
  const world = device();
  const { app, clock } = world;
  const deckId = expectOk(app.createDeck("HSK 1")).id;
  expectOk(app.createDeck("Trống"));
  expectOk(app.addCard(deckId, { hanzi: "书", meaning: "sách", wordTypes: ["n"], example: "看书。" }));
  expectOk(app.addCard(deckId, { hanzi: "水", meaning: "nước" }));
  expectOk(app.setNewWordsPerDay(1));
  answer(app, "again");
  clock.set("2026-03-02T09:00:00");
  answer(app, "easy");
  return { ...world, deckId };
}

function answer(app: App, rating: "again" | "easy") {
  const { current } = app.studySession();
  if (!current) throw new Error("Nothing to study");
  app.showCard(current.card.id, current.direction);
  expectOk(app.rateCard(current.card.id, current.direction, rating));
}

/** Everything a learner can see. */
function view(app: App) {
  return {
    decks: app.listDecks(),
    cards: app.listDecks().flatMap((deck) => app.listCards(deck.id)),
    next: app.listDecks().flatMap((deck) => app.listCards(deck.id)).map((card) => app.nextReview(card.id)),
    limit: app.newWordsPerDay(),
    activity: app.studyActivity(),
    streak: app.dailyStreak(),
    session: app.studySession(),
  };
}

describe("a backup", () => {
  it("is one versioned file, named for the local day", () => {
    const { app } = usedDevice();
    const file = app.exportBackup();

    expect(file.name).toBe("the-tu-tieng-trung-2026-03-02.json");
    expect(JSON.parse(file.contents)).toMatchObject({ app: "flashcards", version: 2 });
  });

  it("restores the same state on another device", () => {
    const source = usedDevice();
    const target = device("2026-03-02T09:00:00");

    expectOk(target.app.importBackup(source.app.exportBackup().contents));

    expect(view(target.app)).toEqual(view(source.app));
    expect(target.app.dailyStreak()).toBe(2);
  });

  it("replaces everything already there, without merging", () => {
    const source = usedDevice();
    const target = device("2026-03-02T09:00:00");
    const otherId = expectOk(target.app.createDeck("Cũ")).id;
    expectOk(target.app.addCard(otherId, { hanzi: "火", meaning: "lửa" }));
    answer(target.app, "easy");

    expectOk(target.app.importBackup(source.app.exportBackup().contents));

    expect(view(target.app)).toEqual(view(source.app));
  });

  it("can be checked, to tell the learner what it holds, without changing anything", () => {
    const source = usedDevice();
    const target = device();

    expect(expectOk(target.app.checkBackup(source.app.exportBackup().contents))).toEqual({
      exportedOn: "2026-03-02",
      deckCount: 2,
      cardCount: 2,
    });
    expect(target.app.listDecks()).toEqual([]);
  });
});

describe("an invalid file", () => {
  const good = () => usedDevice().app.exportBackup().contents;

  /** Loosely typed, so a test can damage anything. */
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const damaged = (damage: (file: any) => void) => {
    const file = JSON.parse(good());
    damage(file);
    return JSON.stringify(file);
  };

  const card = (file: any) => file.data.cards[0];
  const state = (file: any) => card(file).reviews.recognise;

  const broken: [string, string][] = [
    ["empty", ""],
    ["not JSON", "hanzi | meaning"],
    ["cut short", good().slice(0, -10)],
    ["null", "null"],
    ["some other JSON", '{"decks":[]}'],
    ["from another app", damaged((f) => (f.app = "notes"))],
    ["without an export time", damaged((f) => delete f.exportedAt)],
    ["without data", damaged((f) => delete f.data)],
    ["without decks", damaged((f) => delete f.data.decks)],
    ["with cards that are not a list", damaged((f) => (f.data.cards = {}))],
    ["without settings", damaged((f) => delete f.data.settings)],
    ["without study activity", damaged((f) => delete f.data.studyDays)],
    ["with a nameless deck", damaged((f) => (f.data.decks[0].name = " "))],
    ["with a deck listed twice", damaged((f) => f.data.decks.push(f.data.decks[0]))],
    ["with a card in no deck", damaged((f) => (card(f).deckId = "gone"))],
    ["with a card listed twice", damaged((f) => f.data.cards.push(card(f)))],
    ["with a word twice in a deck", damaged((f) => (f.data.cards[1].hanzi = card(f).hanzi))],
    ["with a card without hanzi", damaged((f) => (card(f).hanzi = ""))],
    ["with a meaning that is not text", damaged((f) => (card(f).meaning = 5))],
    ["with a card without pinyin", damaged((f) => delete card(f).pinyin)],
    ["with an unknown word type", damaged((f) => (card(f).wordTypes = ["noun"]))],
    ["with word types that are not a list", damaged((f) => (card(f).wordTypes = "n"))],
    ["with a bad creation time", damaged((f) => (card(f).createdAt = "yesterday"))],
    ["with an unknown direction", damaged((f) => (card(f).reviews.write = state(f)))],
    ["with an empty review state", damaged((f) => (card(f).reviews.recognise = {}))],
    ["with a bad due time", damaged((f) => (state(f).dueAt = "soon"))],
    ["with a bad last review time", damaged((f) => (state(f).lastReviewAt = 3))],
    ["with no stability", damaged((f) => (state(f).stability = 0))],
    ["with difficulty out of range", damaged((f) => (state(f).difficulty = 42))],
    ["with an unknown state", damaged((f) => (state(f).state = 9))],
    ["with an unknown schedule status", damaged((f) => (state(f).scheduleStatus = "done"))],
    ["with negative repetitions", damaged((f) => (state(f).reps = -1))],
    ["with a bad shown mark", damaged((f) => (card(f).shown = { on: "today", direction: "recall" }))],
    ["with a bad study date", damaged((f) => (f.data.studyDays["1/3"] = { reviews: 1, newWords: 0 }))],
    ["with a bad study count", damaged((f) => (f.data.studyDays["2026-03-01"].reviews = "1"))],
    ["with a bad limit", damaged((f) => (f.data.settings.newWordsPerDay = -1))],
    ["with a bad streak", damaged((f) => (f.data.streak = { length: 2 }))],
    ["without a streak field", damaged((f) => delete f.data.streak)],
  ];

  it.each(broken)("%s is rejected and nothing changes", (_, contents) => {
    const { app, storage } = usedDevice();
    const before = storage.load();
    const rejected = { ok: false, error: "not-a-backup" };

    expect(app.checkBackup(contents)).toEqual(rejected);
    expect(app.importBackup(contents)).toEqual(rejected);
    expect(storage.load()).toEqual(before);
  });

  it("from a newer version of the app is told apart from a damaged one", () => {
    const { app } = device();
    const newer = damaged((f) => (f.version = 3));

    expect(app.importBackup(newer)).toEqual({ ok: false, error: "newer-version" });
    expect(app.listDecks()).toEqual([]);
  });
});

describe("a backup of a device with no activity yet", () => {
  it("restores, with no streak", () => {
    const source = device();
    const { app } = usedDevice();

    expectOk(app.importBackup(source.app.exportBackup().contents));

    expect(app.listDecks()).toEqual([]);
    expect(app.dailyStreak()).toBe(0);
    expect(app.newWordsPerDay()).toBe(10);
  });
});

describe("any data the app can produce", () => {
  it("is accepted back after months of mixed ratings, pastes and edits", () => {
    const { app, clock } = device();
    const deckId = expectOk(app.createDeck("HSK 1")).id;
    expectOk(app.savePaste(deckId, app.parsePaste("书 | sách\n水 | nước\n火 | lửa")));
    const ratings = ["again", "again", "hard", "good", "easy"] as const;
    for (let i = 0; i < 300; i++) {
      const { current } = app.studySession();
      if (current) expectOk(app.rateCard(current.card.id, current.direction, ratings[i % 7] ?? "again"));
      clock.advance(current ? 60_000 : 9 * 24 * 3_600_000);
    }
    expectOk(app.updateCard(app.listCards(deckId)[0].id, { hanzi: "书本", meaning: "sách vở" }));

    expectOk(device().app.importBackup(app.exportBackup().contents));
  });
});

describe("restoring an old backup", () => {
  it("brings in cards saved by v1 with no word types, history intact", () => {
    const source = usedDevice();
    const file = JSON.parse(source.app.exportBackup().contents);
    file.version = 1;
    file.data.cards = file.data.cards.map(({ wordTypes, ...card }: Card) => ({
      ...card,
      hanViet: wordTypes.length ? "thư" : "",
    }));
    const target = device("2026-03-02T09:00:00");

    expectOk(target.app.importBackup(JSON.stringify(file)));

    const cards = view(source.app).cards.map((card) => ({ ...card, wordTypes: [] }));
    expect(view(target.app).cards).toEqual(cards);
    expect(target.storage.load()?.cards).toEqual(cards);
  });

  it("does not bring back a streak that has since been missed", () => {
    const contents = usedDevice().app.exportBackup().contents;
    const later = device("2026-04-01T09:00:00");

    expectOk(later.app.importBackup(contents));

    expect(later.app.dailyStreak()).toBe(0);
  });
});
