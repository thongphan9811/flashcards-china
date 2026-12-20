import { describe, expect, it } from "vitest";
import { createApp } from "./app";
import { memoryStorage } from "./storage";
import { expectOk, fakeClock } from "./testing";

function setup() {
  const app = createApp({ storage: memoryStorage(), clock: fakeClock() });
  const deckId = expectOk(app.createDeck("HSK 1")).id;
  return { app, deckId };
}

describe("reading a paste", () => {
  it("reads hanzi, meaning, word types and example separated by |, one word per line", () => {
    const { app } = setup();

    const rows = app.parsePaste("学习 | học tập | v, n | 我学习中文。\n书|sách");

    expect(rows).toMatchObject([
      { hanzi: "学习", meaning: "học tập", wordTypes: "v, n", example: "我学习中文。" },
      { hanzi: "书", meaning: "sách", wordTypes: "", example: "" },
    ]);
  });
});

describe("separators and stray lines", () => {
  it("reads rows pasted from a spreadsheet, where a cell may contain |", () => {
    const { app } = setup();

    const rows = app.parsePaste("书\tsách | vở\t\t\r\n\t người bạn\t\r\n");

    expect(rows).toMatchObject([
      { line: 1, hanzi: "书", meaning: "sách | vở", wordTypes: "", example: "" },
      { line: 2, hanzi: "", meaning: "người bạn" },
    ]);
    expect(rows).toHaveLength(2);
  });

  it("ignores blank lines but keeps each row's line number", () => {
    const { app } = setup();

    const rows = app.parsePaste("\n书|sách\n   \n\n人|người\n");

    expect(rows.map((row) => [row.line, row.hanzi])).toEqual([
      [2, "书"],
      [5, "人"],
    ]);
  });
});

describe("previewing a paste", () => {
  const preview = (app: ReturnType<typeof setup>["app"], deckId: string, text: string) =>
    app.previewPaste(deckId, app.parsePaste(text));

  it("fills in pinyin and saves nothing", () => {
    const { app, deckId } = setup();

    const rows = preview(app, deckId, "你好|xin chào\n银行|ngân hàng");

    expect(rows).toMatchObject([
      { pinyin: "nǐ hǎo", problem: null },
      { pinyin: "yín háng", problem: null },
    ]);
    expect(app.listCards(deckId)).toEqual([]);
  });

  it("marks lines without hanzi or meaning", () => {
    const { app, deckId } = setup();

    const rows = preview(app, deckId, "书\n|sách\n人|người");

    expect(rows.map((row) => row.problem)).toEqual(["meaning-required", "hanzi-required", null]);
  });

  it("marks a line with more than four fields, keeping the extra text", () => {
    const { app, deckId } = setup();

    const rows = preview(app, deckId, "书|sách|n|我看书。|thừa\n人|người|n|||");

    expect(rows).toMatchObject([
      { problem: "too-many-fields", row: { example: "我看书。 | thừa" } },
      { problem: null, row: { example: "" } },
    ]);
  });

  it("marks a line with an unknown word type, until it is corrected", () => {
    const { app, deckId } = setup();
    const [row] = app.parsePaste("书|sách|n, danh từ");

    expect(app.previewPaste(deckId, [row])[0].problem).toBe("unknown-type");
    expect(app.savePaste(deckId, [row])).toMatchObject({ value: { added: 0, invalid: [{ hanzi: "书" }] } });

    const corrected = app.editPasteRow(row, { wordTypes: "n" });
    expect(app.previewPaste(deckId, [corrected])[0].problem).toBeNull();
  });

  it("marks words already in the deck and words repeated within the paste", () => {
    const { app, deckId } = setup();
    app.addCard(deckId, { hanzi: "书", meaning: "sách" });

    const rows = preview(app, deckId, "书|quyển sách\n人|người\n 人 |con người");

    expect(rows.map((row) => row.problem)).toEqual(["duplicate", null, "repeated"]);
  });

  it("does not call a word repeated when its earlier line cannot be saved", () => {
    const { app, deckId } = setup();

    const rows = preview(app, deckId, "人\n人|người");

    expect(rows.map((row) => row.problem)).toEqual(["meaning-required", null]);
  });
});

describe("correcting the preview", () => {
  it("shows typed pinyin as typed, so syllables can be separated", () => {
    const { app, deckId } = setup();
    const [row] = app.parsePaste("长大|lớn lên");

    const [preview] = app.previewPaste(deckId, [app.editPasteRow(row, { pinyin: "zhǎng " })]);

    expect(preview.pinyin).toBe("zhǎng ");
  });

  it("keeps pinyin following the hanzi until the learner edits it", () => {
    const { app, deckId } = setup();
    const [row] = app.parsePaste("书|sách");

    const [preview] = app.previewPaste(deckId, [app.editPasteRow(row, { hanzi: "银行" })]);

    expect(preview.pinyin).toBe("yín háng");
  });

  it("accepts a line with extra fields once the learner has edited it", () => {
    const { app, deckId } = setup();
    const [row] = app.parsePaste("书|sách|n|我看书。|thừa");

    const [preview] = app.previewPaste(deckId, [app.editPasteRow(row, { example: "我看书。" })]);

    expect(preview.problem).toBeNull();
  });
});

describe("saving a paste", () => {
  it("adds the good rows as cards, with pinyin and the learner's corrections", () => {
    const { app, deckId } = setup();
    const [first, second] = app.parsePaste("学习|học| V,n,, v |我学习中文。\n长|lớn lên");

    app.savePaste(deckId, [
      app.editPasteRow(first, { meaning: "học tập" }),
      app.editPasteRow(second, { pinyin: "zhǎng" }),
    ]);

    expect(app.listCards(deckId)).toMatchObject([
      { hanzi: "学习", meaning: "học tập", wordTypes: ["n", "v"], example: "我学习中文。", pinyin: "xué xí" },
      { hanzi: "长", meaning: "lớn lên", pinyin: "zhǎng" },
    ]);
  });

  it("skips duplicates and hands back invalid lines so they are not lost", () => {
    const { app, deckId } = setup();
    app.addCard(deckId, { hanzi: "书", meaning: "sách" });

    const saved = expectOk(app.savePaste(deckId, app.parsePaste("书|sách\n人|người\n人|người\n好")));

    expect(saved.added).toBe(1);
    expect(saved.invalid).toMatchObject([{ line: 4, hanzi: "好" }]);
    expect(app.listCards(deckId).map((card) => card.hanzi)).toEqual(["书", "人"]);
  });

  it("refuses a deck that no longer exists", () => {
    const { app } = setup();

    expect(app.savePaste("missing", app.parsePaste("书|sách"))).toEqual({ ok: false, error: "deck-not-found" });
  });
});
