import { pinyin } from "pinyin-pro";

/** Pinyin with tone marks, one syllable per character; other text is left as it is. */
export function suggestPinyin(hanzi: string): string {
  return pinyin(hanzi.trim(), { nonZh: "consecutive" });
}
