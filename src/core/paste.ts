import { cardOperations, isDuplicate, trimCardInput, type CardError } from "./cards";
import { suggestPinyin } from "./pinyin";
import type { Result } from "./result";
import type { Store } from "./store";
import { isWordType, type WordType } from "./types";

/** One line of a paste, as the learner sees and corrects it in the preview. */
export interface PasteRow {
  /** Line number in the pasted text, from 1. Identifies the row. */
  line: number;
  hanzi: string;
  meaning: string;
  /** Codes separated by commas, as typed. */
  wordTypes: string;
  example: string;
  /** Left unset, pinyin follows the hanzi. */
  pinyin?: string;
  /** The line had more than four fields; the extra text is kept in `example`. */
  overflow?: boolean;
}

export type PasteProblem = Exclude<CardError, "deck-not-found"> | "too-many-fields" | "unknown-type" | "repeated";

export interface PreviewRow {
  row: PasteRow;
  pinyin: string;
  /** Why the row will not be saved, or `null` if it will. */
  problem: PasteProblem | null;
}

/** `null` when any of the codes is not a word type. */
function readWordTypes(text: string): WordType[] | null {
  const codes = text.split(",").map((code) => code.trim().toLowerCase()).filter(Boolean);
  return codes.every(isWordType) ? codes : null;
}

/** Tabs win over `|`, so a spreadsheet cell may contain `|`. */
function parseLine(text: string, line: number): PasteRow {
  // Only the end is trimmed: a leading tab is an empty hanzi cell.
  const content = text.trimEnd();
  const separator = content.includes("\t") ? "\t" : "|";
  const [hanzi = "", meaning = "", wordTypes = "", ...rest] = content.split(separator).map((field) => field.trim());
  while (rest.length > 1 && !rest[rest.length - 1]) rest.pop();
  const example = rest.join(separator === "|" ? " | " : " ");
  return { line, hanzi, meaning, wordTypes, example, ...(rest.length > 1 && { overflow: true }) };
}

export function pasteOperations(store: Store) {
  const toCardInput = ({ wordTypes, ...row }: PasteRow) => ({ ...row, wordTypes: readWordTypes(wordTypes) ?? [] });

  function previewPaste(deckId: string, rows: PasteRow[]): PreviewRow[] {
    const { cards } = store.read();
    const savable = new Set<string>();

    return rows.map((row) => {
      const { hanzi, meaning } = trimCardInput(toCardInput(row));
      let problem: PasteProblem | null = null;
      if (!hanzi) problem = "hanzi-required";
      else if (!meaning) problem = "meaning-required";
      else if (row.overflow) problem = "too-many-fields";
      else if (isDuplicate(cards, deckId, hanzi)) problem = "duplicate";
      else if (!readWordTypes(row.wordTypes)) problem = "unknown-type";
      else if (savable.has(hanzi)) problem = "repeated";
      else savable.add(hanzi);
      return { row, pinyin: row.pinyin ?? suggestPinyin(hanzi), problem };
    });
  }

  const { addCard } = cardOperations(store);

  return {
    previewPaste,

    /** A change made by the learner in the preview. Editing a row settles its extra fields. */
    editPasteRow(row: PasteRow, changes: Partial<Omit<PasteRow, "line" | "overflow">>): PasteRow {
      return { ...row, ...changes, overflow: false };
    },

    /** Saves every row without a problem. Invalid rows come back to be corrected; duplicates are done with. */
    savePaste(deckId: string, rows: PasteRow[]): Result<{ added: number; invalid: PasteRow[] }, "deck-not-found"> {
      if (!store.read().decks.some((deck) => deck.id === deckId)) return { ok: false, error: "deck-not-found" };

      let added = 0;
      const invalid: PasteRow[] = [];
      for (const { row, problem } of previewPaste(deckId, rows)) {
        // The single-add path, so every card starts out the same way.
        if (!problem) added += addCard(deckId, toCardInput(row)).ok ? 1 : 0;
        else if (problem !== "duplicate" && problem !== "repeated") invalid.push(row);
      }
      return { ok: true, value: { added, invalid } };
    },

    parsePaste(text: string): PasteRow[] {
      return text.split("\n").flatMap((content, index) => (content.trim() ? [parseLine(content, index + 1)] : []));
    },
  };
}
