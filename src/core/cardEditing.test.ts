import { describe, expect, it } from "vitest";
import { createApp } from "./app";
import { memoryStorage } from "./storage";
import { expectOk, fakeClock } from "./testing";

function setup() {
  const storage = memoryStorage();
  const clock = fakeClock();
  const app = createApp({ storage, clock });
  const deckId = expectOk(app.createDeck("HSK 1")).id;
  const add = (hanzi: string, meaning: string) => expectOk(app.addCard(deckId, { hanzi, meaning }));
  const reload = () => createApp({ storage, clock });
  /** Rates a card for real and returns it with its review history. */
  const giveHistory = (cardId: string) => expectOk(app.rateCard(cardId, "recognise", "good"));
  return { app, clock, deckId, add, reload, giveHistory };
}

describe("editing a card", () => {
  it("saves the new values and keeps the card's review history", () => {
    const { app, clock, deckId, add, reload, giveHistory } = setup();
    const card = add("书", "sach");
    const studied = giveHistory(card.id);
    clock.advance(86_400_000);

    expectOk(app.updateCard(card.id, { hanzi: " 书 ", meaning: " sách ", pinyin: "shū", wordTypes: ["n"] }));

    expect(reload().listCards(deckId)).toEqual([
      { ...studied, meaning: "sách", pinyin: "shū", wordTypes: ["n"] },
    ]);
  });
});

describe("what an edit refuses", () => {
  it("does not let a required field be emptied", () => {
    const { app, deckId, add } = setup();
    const card = add("书", "sách");

    expect(app.updateCard(card.id, { hanzi: " ", meaning: "sách" })).toEqual({ ok: false, error: "hanzi-required" });
    expect(app.updateCard(card.id, { hanzi: "书", meaning: "" })).toEqual({ ok: false, error: "meaning-required" });
    expect(app.listCards(deckId)).toEqual([card]);
  });

  it("does not create a duplicate in the deck", () => {
    const { app, deckId, add } = setup();
    add("书", "sách");
    const card = add("水", "nước");

    expect(app.updateCard(card.id, { hanzi: " 书 ", meaning: "nước" })).toEqual({ ok: false, error: "duplicate" });
    expect(app.listCards(deckId)[1]).toEqual(card);
  });

  it("allows a hanzi that only another deck has", () => {
    const { app, add } = setup();
    const otherId = expectOk(app.createDeck("Du lịch")).id;
    expectOk(app.addCard(otherId, { hanzi: "书", meaning: "sách" }));
    const card = add("水", "nước");

    expectOk(app.updateCard(card.id, { hanzi: "书", meaning: "sách" }));
  });

  it("fills pinyin again when it is cleared", () => {
    const { app, add } = setup();
    const card = add("书", "sách");

    const updated = expectOk(app.updateCard(card.id, { hanzi: "银行", meaning: "ngân hàng", pinyin: " " }));

    expect(updated.pinyin).toBe("yín háng");
  });

  it("refuses a card that does not exist", () => {
    const { app } = setup();

    expect(app.updateCard("missing", { hanzi: "书", meaning: "sách" })).toEqual({ ok: false, error: "card-not-found" });
  });
});

describe("deleting a card", () => {
  it("removes the word from the deck", () => {
    const { app, deckId, add, reload } = setup();
    const card = add("书", "sách");
    add("水", "nước");

    expectOk(app.deleteCard(card.id));

    expect(reload().listCards(deckId).map((c) => c.hanzi)).toEqual(["水"]);
    expect(reload().getDeck(deckId)?.wordCount).toBe(1);
  });

  it("can be undone, restoring the card, its history and its place in the table", () => {
    const { app, deckId, add, reload, giveHistory } = setup();
    add("一", "một");
    const card = add("二", "hai");
    add("三", "ba");
    const studied = giveHistory(card.id);

    const deleted = expectOk(app.deleteCard(card.id));
    expectOk(deleted.undo());

    const cards = reload().listCards(deckId);
    expect(cards.map((c) => c.hanzi)).toEqual(["一", "二", "三"]);
    expect(cards[1]).toEqual(studied);
  });

  it("restores the card only once when Undo is used twice", () => {
    const { app, deckId, add } = setup();
    const deleted = expectOk(app.deleteCard(add("书", "sách").id));

    expectOk(deleted.undo());
    expectOk(deleted.undo());

    expect(app.listCards(deckId)).toHaveLength(1);
  });

  it("does not undo into a duplicate when the word was added again meanwhile", () => {
    const { app, deckId, add } = setup();
    const deleted = expectOk(app.deleteCard(add("书", "sách").id));
    add("书", "quyển sách");

    expect(deleted.undo()).toEqual({ ok: false, error: "duplicate" });
    expect(app.listCards(deckId)).toMatchObject([{ meaning: "quyển sách" }]);
  });

  it("does not undo into a deck that has since been deleted", () => {
    const { app, deckId, add } = setup();
    const deleted = expectOk(app.deleteCard(add("书", "sách").id));
    expectOk(app.deleteDeck(deckId));

    expect(deleted.undo()).toEqual({ ok: false, error: "deck-not-found" });
    expect(app.listCards(deckId)).toEqual([]);
  });

  it("refuses a card that does not exist", () => {
    const { app } = setup();

    expect(app.deleteCard("missing")).toEqual({ ok: false, error: "card-not-found" });
  });
});

describe("searching the table", () => {
  function withWords() {
    const context = setup();
    const { app, deckId } = context;
    app.addCard(deckId, { hanzi: "你好", meaning: "Xin chào" });
    app.addCard(deckId, { hanzi: "银行", meaning: "ngân hàng", example: "我去银行。" });
    app.addCard(deckId, { hanzi: "路", meaning: "đường đi" });
    const find = (query: string) => app.searchCards(deckId, query).map((card) => card.hanzi);
    return { ...context, find };
  }

  it("finds words by any column", () => {
    const { find } = withWords();

    expect(find("好")).toEqual(["你好"]);
    expect(find("nǐ hǎo")).toEqual(["你好"]);
    expect(find("xin chào")).toEqual(["你好"]);
    expect(find("Ngân")).toEqual(["银行"]);
    expect(find("我去")).toEqual(["银行"]);
  });

  it("ignores capitals, tone marks and Vietnamese accents, so it works on any keyboard", () => {
    const { find } = withWords();

    expect(find("XIN CHAO")).toEqual(["你好"]);
    expect(find("duong")).toEqual(["路"]);
    expect(find("yinhang")).toEqual(["银行"]);
  });

  it("shows every card for a blank search and none when nothing matches", () => {
    const { find } = withWords();

    expect(find("  ")).toEqual(["你好", "银行", "路"]);
    expect(find("zzz")).toEqual([]);
  });

  it("stays within the deck", () => {
    const { app, find } = withWords();
    const otherId = expectOk(app.createDeck("Du lịch")).id;
    app.addCard(otherId, { hanzi: "好", meaning: "tốt" });

    expect(find("好")).toEqual(["你好"]);
  });
});

describe("filtering the table by type", () => {
  it("shows the words of that type, narrowed by any search text", () => {
    const { app, deckId } = setup();
    app.addCard(deckId, { hanzi: "书", meaning: "sách", wordTypes: ["n"] });
    app.addCard(deckId, { hanzi: "学习", meaning: "học tập", wordTypes: ["n", "v"] });
    app.addCard(deckId, { hanzi: "好", meaning: "tốt" });
    const find = (query: string, type?: "n" | "v") => app.searchCards(deckId, query, type).map((card) => card.hanzi);

    expect(find("", "n")).toEqual(["书", "学习"]);
    expect(find("", "v")).toEqual(["学习"]);
    expect(find("sach", "n")).toEqual(["书"]);
    expect(find("tot", "n")).toEqual([]);
    expect(find("")).toEqual(["书", "学习", "好"]);
  });
});
