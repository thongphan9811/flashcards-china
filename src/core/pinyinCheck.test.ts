import { describe, expect, it } from "vitest";
import { createApp } from "./app";
import { memoryStorage } from "./storage";
import { fakeClock } from "./testing";

const app = createApp({ storage: memoryStorage(), clock: fakeClock() });

/** Right or wrong for each syllable, in order. */
const marks = (card: string, typed: string) => app.checkPinyin(card, typed).map(({ correct }) => correct);

describe("checking typed pinyin", () => {
  it.each([
    ["shěn hé", "shen3 he2"],
    ["tà shí", "ta4 shi2"],
    ["guān niàn", "guan1 nian4"],
    ["jiē shi", "jie1 shi"],
  ])("accepts %s typed as %s", (card, typed) => {
    const result = marks(card, typed);

    expect(result).toEqual([true, true]);
  });

  it("accepts v for ü", () => {
    expect(marks("lǜ", "lv4")).toEqual([true]);
  });

  it("marks only the syllable with the wrong tone", () => {
    expect(marks("guān niàn", "guan1 nian2")).toEqual([true, false]);
  });

  it("marks a missing tone, or a tone on a neutral syllable, wrong", () => {
    expect(marks("jiē shi", "jie shi4")).toEqual([false, false]);
  });

  it("accepts 5 or 0 for a neutral syllable", () => {
    expect(marks("jiē shi", "jie1 shi5")).toEqual([true, true]);
    expect(marks("jiē shi", "jie1 shi0")).toEqual([true, true]);
  });

  it("ignores capitals and spacing", () => {
    for (const typed of ["  SHEN3   He2 ", "shen3he2", "shen 3 he 2"]) {
      expect(marks("shěn hé", typed)).toEqual([true, true]);
    }
    expect(marks("jiē shi", "jie1shi")).toEqual([true, true]);
    expect(marks("Lǚ", "LV3")).toEqual([true]);
  });

  it("marks missing and extra syllables wrong", () => {
    expect(app.checkPinyin("shěn hé", "shen3")).toEqual([
      { expected: "shěn", typed: "shen3", correct: true },
      { expected: "hé", typed: "", correct: false },
    ]);
    expect(app.checkPinyin("lǜ", "lv4 se4")).toEqual([
      { expected: "lǜ", typed: "lü4", correct: true },
      { expected: "", typed: "se4", correct: false },
    ]);
  });

  it("splits card pinyin written without spaces", () => {
    expect(marks("jiēshi", "jie1 shi")).toEqual([true, true]);
    expect(marks("fāngàn", "fang1 an4")).toEqual([false, false]);
    expect(marks("fāngàn", "fan1 gan4")).toEqual([true, true]);
    expect(marks("Xī'ān", "xi1 an1")).toEqual([true, true]);
  });

  it("accepts full-width input and rejects tone marks in place of numbers", () => {
    expect(marks("shěn hé", "ｓｈｅｎ３　ｈｅ２")).toEqual([true, true]);
    expect(marks("shěn hé", "shěn hé")).toEqual([false, false]);
  });

  it("returns nothing to mark when nothing was typed and the card has no letters", () => {
    expect(app.checkPinyin("", "")).toEqual([]);
  });
});

describe("card pinyin the learner wrote with tone numbers", () => {
  it("is matched like pinyin with tone marks", () => {
    const app = createApp({ storage: memoryStorage(), clock: fakeClock() });
    const right = (card: string, typed: string) => app.checkPinyin(card, typed).every((mark) => mark.correct);

    expect(right("shen3 he2", "shen3 he2")).toBe(true);
    expect(right("jie1 shi5", "jie1 shi")).toBe(true);
    expect(right("shen3 he2", "shen3 he4")).toBe(false);
    // Erhua written as one syllable on the card.
    expect(right("nǎr", "nar3")).toBe(true);
  });
});
