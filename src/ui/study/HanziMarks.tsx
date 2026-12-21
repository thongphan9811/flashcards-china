import type { CharacterCheck } from "@/core/hanziCheck";

/** What the learner typed, marked character by character against the correct hanzi. */
export function HanziMarks({ characters }: { characters: CharacterCheck[] }) {
  return (
    <ul aria-label="Kết quả chữ Hán" lang="zh-Hans" className="flex flex-wrap justify-center gap-2">
      {characters.map(({ expected, typed, correct }, index) => (
        <li
          key={index}
          className={`min-w-12 rounded-lg border px-3 py-1 text-3xl ${correct ? "border-green-700 text-green-800" : "border-red-700 text-red-700"}`}
        >
          <span aria-hidden="true" className="text-sm">
            {correct ? "✓ " : "✗ "}
          </span>
          <span className="sr-only">{correct ? "Đúng: " : "Sai: "}</span>
          {typed || <span className="text-base">(thiếu)</span>}
          {!correct && (
            <span className="block text-xs">
              {expected ? (
                <>
                  đáp án: <span lang="zh-Hans">{expected}</span>
                </>
              ) : (
                "(thừa)"
              )}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
