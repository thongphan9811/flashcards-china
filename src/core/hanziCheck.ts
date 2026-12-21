export interface CharacterCheck {
  /** The card's character; empty when the learner typed one too many. */
  expected: string;
  /** What was typed in that place; empty when the learner left it out. */
  typed: string;
  correct: boolean;
}

export interface HanziCheck {
  /** True only when every character matches and the card has some. */
  correct: boolean;
  characters: CharacterCheck[];
}

/** The characters that count: NFKC (full-width becomes plain), without whitespace or punctuation. */
const significant = (text: string): string[] => [...text.normalize("NFKC").replace(/[\s\p{P}]+/gu, "")];

/** Compares character by character, in order. Exact: traditional forms do not match simplified. */
function checkHanzi(cardHanzi: string, typed: string): HanziCheck {
  const expected = significant(cardHanzi);
  const answer = significant(typed);
  const characters = Array.from({ length: Math.max(expected.length, answer.length) }, (_, index) => ({
    expected: expected[index] ?? "",
    typed: answer[index] ?? "",
    correct: expected[index] !== undefined && expected[index] === answer[index],
  }));
  return { correct: characters.length > 0 && characters.every(({ correct }) => correct), characters };
}

export function hanziCheckOperations() {
  return { checkHanzi };
}
