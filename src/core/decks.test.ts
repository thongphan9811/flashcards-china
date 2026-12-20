import { describe, expect, it } from "vitest";
import { createApp } from "./app";
import { memoryStorage } from "./storage";
import { expectOk, fakeClock } from "./testing";

function setup() {
  const storage = memoryStorage();
  const clock = fakeClock();
  const app = createApp({ storage, clock });
  /** What a learner sees after closing and reopening the app. */
  const reload = () => createApp({ storage, clock });
  return { app, clock, reload };
}

describe("decks", () => {
  it("lists a new deck with zero words", () => {
    const { app } = setup();

    app.createDeck("HSK 1");

    expect(app.listDecks()).toMatchObject([{ name: "HSK 1", wordCount: 0 }]);
  });

  it("renames a deck", () => {
    const { app } = setup();
    const { id } = expectOk(app.createDeck("HSK 1"));

    app.renameDeck(id, "  Du lịch  ");

    expect(app.listDecks()).toMatchObject([{ id, name: "Du lịch" }]);
  });

  it("keeps decks after a reload", () => {
    const { app, reload } = setup();

    app.createDeck("HSK 1");
    app.createDeck("HSK 2");

    expect(reload().listDecks().map((deck) => deck.name)).toEqual(["HSK 1", "HSK 2"]);
  });

  it("refuses a blank name, on create and on rename", () => {
    const { app } = setup();
    const { id } = expectOk(app.createDeck("HSK 1"));

    expect(app.createDeck("   ")).toEqual({ ok: false, error: "name-required" });
    expect(app.renameDeck(id, "")).toEqual({ ok: false, error: "name-required" });
    expect(app.listDecks().map((deck) => deck.name)).toEqual(["HSK 1"]);
  });
});

describe("deleting a deck", () => {
  it("removes the deck and its cards, leaving other decks alone", () => {
    const { app, reload } = setup();
    const { id } = expectOk(app.createDeck("HSK 1"));
    const other = expectOk(app.createDeck("HSK 2"));
    expectOk(app.addCard(id, { hanzi: "书", meaning: "sách" }));
    expectOk(app.addCard(other.id, { hanzi: "水", meaning: "nước" }));

    expectOk(app.deleteDeck(id));

    expect(reload().listDecks()).toMatchObject([{ id: other.id, wordCount: 1 }]);
    expect(reload().listCards(id)).toEqual([]);
    expect(reload().listCards(other.id)).toHaveLength(1);
  });

  it("refuses a deck that does not exist", () => {
    const { app } = setup();

    expect(app.deleteDeck("missing")).toEqual({ ok: false, error: "deck-not-found" });
  });
});
