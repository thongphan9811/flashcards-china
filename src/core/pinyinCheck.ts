export interface SyllableCheck {
  /** The card's syllable with its tone mark; empty when the learner typed one too many. */
  expected: string;
  /** What was typed for it, lower-cased; empty when the learner left it out. */
  typed: string;
  correct: boolean;
}

const TONE_MARKS: Record<string, string> = { "\u0304": "1", "\u0301": "2", "\u030c": "3", "\u0300": "4" };

/** An initial, vowels, and a final n, ng or r that does not start the next syllable. */
const SYLLABLE = /(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[aeiouü]+(?:ng(?![aeiouü])|n(?![aeiouü])|r(?![aeiouü]))?/y;

/** Splits letters written together; anything that is not pinyin is kept whole. */
function splitSyllables(letters: string): string[] {
  const found: string[] = [];
  SYLLABLE.lastIndex = 0;
  while (SYLLABLE.lastIndex < letters.length) {
    const match = SYLLABLE.exec(letters);
    if (!match) return [letters];
    found.push(match[0]);
  }
  return found;
}

interface Syllable {
  /** As written, tone mark included. */
  text: string;
  letters: string;
  /** `""` when neutral. */
  tone: string;
}

/** The syllables of a card's pinyin, however it is spaced. */
function cardSyllables(cardPinyin: string): Syllable[] {
  // The learner may have written the card with tone numbers.
  if (/\d/.test(cardPinyin)) {
    return typedSyllables(cardPinyin).map((s) => ({ ...s, tone: /^[1-4]$/.test(s.tone) ? s.tone : "" }));
  }
  return (cardPinyin.toLowerCase().normalize("NFC").match(/\p{L}+/gu) ?? []).flatMap((word) => {
    // One entry per letter, so a tone stays with its syllable after the split.
    const characters = [...word].map((character) => {
      let tone = "";
      const letter = character
        .normalize("NFD")
        .replace(/[\u0304\u0301\u030c\u0300]/, (mark) => {
          tone = TONE_MARKS[mark];
          return "";
        })
        .normalize("NFC");
      return { text: character, letter: letter === "v" ? "ü" : letter, tone };
    });
    let start = 0;
    return splitSyllables(characters.map(({ letter }) => letter).join("")).map((letters) => {
      const own = characters.slice(start, (start += letters.length));
      return { text: own.map(({ text }) => text).join(""), letters, tone: own.map(({ tone }) => tone).join("") };
    });
  });
}

/** The syllables the learner typed, each with the number after it. */
function typedSyllables(typed: string): { text: string; letters: string; tone: string }[] {
  const tidied = typed
    .normalize("NFKC") // Chinese input methods can type full-width letters and digits.
    .toLowerCase()
    .replaceAll("v", "ü")
    .replace(/\s+(?=\d)/g, "");
  return [...tidied.matchAll(/(\p{L}+)(\d*)/gu)].flatMap(([, word, number]) =>
    splitSyllables(word).map((letters, index, all) => {
      const tone = index === all.length - 1 ? number : "";
      return { text: letters + tone, letters, tone };
    }),
  );
}

const toneMatches = (expected: string, typed: string) =>
  expected === "" ? ["", "0", "5"].includes(typed) : typed === expected;

/** Compares syllable by syllable, in order. It reads nothing and changes nothing. */
function checkPinyin(cardPinyin: string, typed: string): SyllableCheck[] {
  const expected = cardSyllables(cardPinyin);
  const answers = typedSyllables(typed);
  return Array.from({ length: Math.max(expected.length, answers.length) }, (_, index) => {
    const syllable = expected[index];
    const answer = answers[index];
    return {
      expected: syllable?.text ?? "",
      typed: answer?.text ?? "",
      correct: syllable?.letters === answer?.letters && toneMatches(syllable.tone, answer.tone),
    };
  });
}

export function pinyinCheckOperations() {
  return { checkPinyin };
}
