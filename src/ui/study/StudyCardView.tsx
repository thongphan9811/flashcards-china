"use client";

import { useEffect, useState } from "react";
import type { App } from "@/core/app";
import type { Rating, StudyCard } from "@/core/study";
import { inputClass, primaryButtonClass, secondaryButtonClass } from "../styles";
import { PinyinMarks } from "./PinyinMarks";

const ratings: { value: Rating; label: string }[] = [
  { value: "again", label: "Quên" },
  { value: "hard", label: "Khó" },
  { value: "good", label: "Được" },
  { value: "easy", label: "Dễ" },
];

interface Props {
  studyCard: StudyCard;
  onShow: App["showCard"];
  onCheck: App["checkPinyin"];
  onRate: (rating: Rating) => void;
  /** False when this is the only card left. */
  canSkip: boolean;
  onSkip: () => void;
}

export function StudyCardView({ studyCard: { card, direction }, onShow, onCheck, onRate, canSkip, onSkip }: Props) {
  const [flipped, setFlipped] = useState(false);
  const [typed, setTyped] = useState("");
  useEffect(() => onShow(card.id, direction), [onShow, card.id, direction]);

  const recognise = direction === "recognise";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-stone-200 bg-white p-6 text-center [overflow-wrap:anywhere]">
        <p className="text-sm text-stone-500">{recognise ? "Nghĩa là gì?" : "Viết chữ Hán thế nào?"}</p>
        {recognise ? (
          <p lang="zh-Hans" className="text-5xl">
            {card.hanzi}
          </p>
        ) : (
          <p className="text-3xl">{card.meaning}</p>
        )}
        {flipped && (
          <div className="flex w-full flex-col gap-2 border-t border-stone-200 pt-3">
            {!recognise && (
              <p lang="zh-Hans" className="text-5xl">
                {card.hanzi}
              </p>
            )}
            <p className="text-xl">{card.pinyin}</p>
            {typed.trim() && <PinyinMarks syllables={onCheck(card.pinyin, typed)} />}
            {recognise && <p className="text-2xl">{card.meaning}</p>}
            {card.wordTypes.length > 0 && <p className="text-stone-600">Loại từ: {card.wordTypes.join(", ")}</p>}
            {card.example && (
              <p lang="zh-Hans" className="text-stone-600">
                {card.example}
              </p>
            )}
          </div>
        )}
      </div>
      {flipped ? (
        <div className="grid grid-cols-4 gap-2">
          {ratings.map(({ value, label }) => (
            <button key={value} type="button" onClick={() => onRate(value)} className={`${secondaryButtonClass} px-1 py-3`}>
              {label}
            </button>
          ))}
        </div>
      ) : (
        <>
          <input
            type="text"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            onKeyDown={(event) => {
              // Enter also confirms a Chinese or Vietnamese input method's composition;
              // Safari reports that one only as key code 229.
              if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229) return;
              // Otherwise the same key press reaches whatever is focused next.
              event.preventDefault();
              setFlipped(true);
            }}
            aria-label="Gõ pinyin (không bắt buộc)"
            placeholder="Gõ pinyin, ví dụ: shen3 he2"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            className={inputClass}
          />
          <button type="button" onClick={() => setFlipped(true)} className={`${primaryButtonClass} py-3`}>
            Lật thẻ
          </button>
        </>
      )}
      <button type="button" onClick={onSkip} disabled={!canSkip} className={`${secondaryButtonClass} disabled:opacity-50`}>
        Bỏ qua
      </button>
    </div>
  );
}
