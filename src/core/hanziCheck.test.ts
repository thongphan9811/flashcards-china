import { describe, expect, it } from "vitest";
import { createApp } from "./app";
import { memoryStorage } from "./storage";
import { fakeClock } from "./testing";

const app = createApp({ storage: memoryStorage(), clock: fakeClock() });

describe("checking typed hanzi", () => {
  it("accepts an exact match and reports each character", () => {
    expect(app.checkHanzi("审核", "审核")).toEqual({
      correct: true,
      characters: [
        { expected: "审", typed: "审", correct: true },
        { expected: "核", typed: "核", correct: true },
      ],
    });
  });

  it.each([
    ["full-width Latin from the keyboard", "ＡＢ", "AB"],
    ["surrounding whitespace", "  审核\n", "审核"],
    ["inner whitespace", "审 　核", "审核"],
    ["Chinese punctuation", "审，核。", "审核"],
    ["Latin punctuation", "审,核!", "审核"],
    ["punctuation on the card", "审核", "审，核"],
  ])("ignores %s", (_name, typed, card) => {
    expect(app.checkHanzi(card, typed).correct).toBe(true);
  });

  it("marks a traditional character wrong at its position", () => {
    const { correct, characters } = app.checkHanzi("审核", "審核");
    expect(correct).toBe(false);
    expect(characters).toEqual([
      { expected: "审", typed: "審", correct: false },
      { expected: "核", typed: "核", correct: true },
    ]);
  });

  it("marks a wrong character in the middle", () => {
    expect(app.checkHanzi("观念性", "观点性").characters.map(({ correct }) => correct)).toEqual([true, false, true]);
  });

  it("represents a missing character", () => {
    expect(app.checkHanzi("审核", "审")).toEqual({
      correct: false,
      characters: [
        { expected: "审", typed: "审", correct: true },
        { expected: "核", typed: "", correct: false },
      ],
    });
  });

  it("represents an extra character", () => {
    expect(app.checkHanzi("审", "审核")).toEqual({
      correct: false,
      characters: [
        { expected: "审", typed: "审", correct: true },
        { expected: "", typed: "核", correct: false },
      ],
    });
  });

  it("does not accept empty input", () => {
    expect(app.checkHanzi("审核", "").correct).toBe(false);
    expect(app.checkHanzi("审核", " ，").correct).toBe(false);
    expect(app.checkHanzi("审核", "").characters.map(({ typed }) => typed)).toEqual(["", ""]);
  });

  it("does not accept anything for a card with no hanzi", () => {
    expect(app.checkHanzi("", "")).toEqual({ correct: false, characters: [] });
  });
});
