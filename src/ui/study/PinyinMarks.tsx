import type { SyllableCheck } from "@/core/pinyinCheck";

/** What the learner typed, marked syllable by syllable. */
export function PinyinMarks({ syllables }: { syllables: SyllableCheck[] }) {
  return (
    <ul aria-label="Kết quả pinyin" className="flex flex-wrap justify-center gap-2">
      {syllables.map(({ expected, typed, correct }, index) => (
        <li
          key={index}
          className={`rounded-lg border px-3 py-1 ${correct ? "border-green-700 text-green-800" : "border-red-700 text-red-700"}`}
        >
          <span aria-hidden="true">{correct ? "✓ " : "✗ "}</span>
          <span className="sr-only">{correct ? "Đúng: " : "Sai: "}</span>
          {typed || "(thiếu)"}
          {!correct && <span className="block text-xs">{expected ? `đáp án: ${expected}` : "(thừa)"}</span>}
        </li>
      ))}
    </ul>
  );
}
