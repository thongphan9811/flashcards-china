import { describe, expect, it } from "vitest";
import { createApp } from "./app";
import { memoryStorage } from "./storage";
import { expectOk, fakeClock } from "./testing";

function setup() {
  const storage = memoryStorage();
  const clock = fakeClock();
  const app = createApp({ storage, clock });
  const deckId = expectOk(app.createDeck("HSK 1")).id;
  const reload = () => createApp({ storage, clock });
  return { app, clock, deckId, reload };
}

describe("adding a card", () => {
  it("shows the word in the deck, with pinyin filled in with tone marks", () => {
    const { app, deckId } = setup();

    app.addCard(deckId, { hanzi: "你好", meaning: "xin chào" });

    expect(app.listCards(deckId)).toMatchObject([
      { hanzi: "你好", meaning: "xin chào", pinyin: "nǐ hǎo", hanViet: "", example: "" },
    ]);
    expect(app.getDeck(deckId)?.wordCount).toBe(1);
  });

  it("keeps Hán Việt and example when given, tidying stray spaces", () => {
    const { app, deckId, reload } = setup();

    app.addCard(deckId, {
      hanzi: " 学习 ",
      meaning: " học tập ",
      hanViet: " học tập ",
      example: " 我学习中文。 ",
    });

    expect(reload().listCards(deckId)).toMatchObject([
      { hanzi: "学习", meaning: "học tập", hanViet: "học tập", example: "我学习中文。" },
    ]);
  });

  it("requires hanzi and meaning", () => {
    const { app, deckId } = setup();

    expect(app.addCard(deckId, { hanzi: "  ", meaning: "sách" })).toEqual({ ok: false, error: "hanzi-required" });
    expect(app.addCard(deckId, { hanzi: "书", meaning: "" })).toEqual({ ok: false, error: "meaning-required" });
    expect(app.listCards(deckId)).toEqual([]);
  });

  it("never overwrites pinyin the learner supplied", () => {
    const { app, deckId } = setup();

    app.addCard(deckId, { hanzi: "长", meaning: "lớn lên", pinyin: "zhǎng" });

    expect(app.listCards(deckId)).toMatchObject([{ pinyin: "zhǎng" }]);
  });

  it("generates pinyin when it is left blank, reading words in context", () => {
    const { app, deckId } = setup();

    app.addCard(deckId, { hanzi: "银行", meaning: "ngân hàng", pinyin: "  " });

    expect(app.listCards(deckId)).toMatchObject([{ pinyin: "yín háng" }]);
  });

  it("does not add the same hanzi to a deck twice", () => {
    const { app, deckId } = setup();
    app.addCard(deckId, { hanzi: "书", meaning: "sách" });

    const again = app.addCard(deckId, { hanzi: " 书 ", meaning: "quyển sách" });

    expect(again).toEqual({ ok: false, error: "duplicate" });
    expect(app.listCards(deckId)).toMatchObject([{ meaning: "sách" }]);
  });

  it("allows the same hanzi in another deck", () => {
    const { app, deckId } = setup();
    const otherId = expectOk(app.createDeck("Du lịch")).id;
    app.addCard(deckId, { hanzi: "书", meaning: "sách" });

    expectOk(app.addCard(otherId, { hanzi: "书", meaning: "sách" }));

    expect(app.listCards(otherId)).toHaveLength(1);
    expect(app.listCards(deckId)).toHaveLength(1);
  });

  it("refuses a deck that does not exist", () => {
    const { app } = setup();

    expect(app.addCard("missing", { hanzi: "书", meaning: "sách" })).toEqual({ ok: false, error: "deck-not-found" });
  });
});
