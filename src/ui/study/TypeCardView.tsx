"use client";

import { useEffect, useState } from "react";
import type { HanziCheck } from "@/core/hanziCheck";
import type { App } from "@/core/app";
import type { Rating, StudyCard } from "@/core/study";
import { inputClass, primaryButtonClass, secondaryButtonClass } from "../styles";
import { HanziMarks } from "./HanziMarks";

const grades: { value: Rating; label: string }[] = [
  { value: "hard", label: "Khó" },
  { value: "good", label: "Được" },
  { value: "easy", label: "Dễ" },
];

interface Props {
  studyCard: StudyCard;
  onShow: App["showCard"];
  onCheck: App["checkHanzi"];
  /** Saves the rating. Called only once the learner picks a grade, or presses "Tiếp". */
  onRate: (rating: Rating) => void;
  /** False when this is the only card left. */
  canSkip: boolean;
  onSkip: () => void;
}

/** Shows the meaning, takes typed hanzi, and reports whether they were right. */
export function TypeCardView({ studyCard: { card, direction }, onShow, onCheck, onRate, canSkip, onSkip }: Props) {
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState<HanziCheck | "gave-up">();
  useEffect(() => onShow(card.id, direction), [onShow, card.id, direction]);

  const submit = () => {
    if (!typed.trim()) return;
    setResult(onCheck(card.hanzi, typed));
  };
  const checked = result === undefined ? undefined : result !== "gave-up" && result.correct;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-stone-200 bg-white p-6 text-center [overflow-wrap:anywhere]">
        <p className="text-sm text-stone-500">Viết chữ Hán thế nào?</p>
        <p className="text-3xl">{card.meaning}</p>
        {card.wordTypes.length > 0 && <p className="text-stone-600">Loại từ: {card.wordTypes.join(", ")}</p>}
        {result !== undefined && (
          <div className="flex w-full flex-col gap-2 border-t border-stone-200 pt-3">
            <p role="status" className={checked ? "font-medium text-green-700" : "font-medium text-red-700"}>
              {result === "gave-up" ? "Không nhớ" : checked ? "Đúng rồi!" : "Chưa đúng"}
            </p>
            {result !== "gave-up" && (
              <>
                <p className="text-sm text-stone-500">Bạn gõ</p>
                {checked ? (
                  <p lang="zh-Hans" className="text-3xl">
                    {typed}
                  </p>
                ) : (
                  <HanziMarks characters={result.characters} />
                )}
              </>
            )}
            {!checked && (
              <>
                <p className="text-sm text-stone-500">Chữ Hán đúng</p>
                <p lang="zh-Hans" className="text-5xl">
                  {card.hanzi}
                </p>
              </>
            )}
          </div>
        )}
      </div>
      {checked === undefined ? (
        <>
          <input
            type="text"
            lang="zh-Hans"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            onKeyDown={(event) => {
              // Enter also confirms an input method's composition; Safari reports that only as key code 229.
              if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229) return;
              event.preventDefault();
              submit();
            }}
            aria-label="Gõ chữ Hán"
            placeholder="Gõ chữ Hán"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            className={inputClass}
          />
          <button type="button" onClick={submit} className={`${primaryButtonClass} py-3`}>
            Kiểm tra
          </button>
          <button type="button" onClick={() => setResult("gave-up")} className={secondaryButtonClass}>
            Không nhớ
          </button>
        </>
      ) : checked ? (
        <div className="grid grid-cols-3 gap-2">
          {grades.map(({ value, label }) => (
            <button key={value} type="button" onClick={() => onRate(value)} className={`${secondaryButtonClass} px-1 py-3`}>
              {label}
            </button>
          ))}
        </div>
      ) : (
        <button type="button" onClick={() => onRate("again")} className={`${primaryButtonClass} py-3`}>
          Tiếp
        </button>
      )}
      {checked === undefined && (
        <button type="button" onClick={onSkip} disabled={!canSkip} className={`${secondaryButtonClass} disabled:opacity-50`}>
          Bỏ qua
        </button>
      )}
    </div>
  );
}
