"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { StudyError } from "@/core/study";
import type { WordType } from "@/core/types";
import { studyErrorMessages } from "../messages";
import { errorClass } from "../styles";
import { TypeFilter } from "../TypeFilter";
import { useApp } from "../useApp";
import { StudyCardView } from "./StudyCardView";
import { TypeCardView } from "./TypeCardView";

/**
 * Studies one deck, or every deck when `deckId` is left out; either can be narrowed to one word type.
 * In "type" mode the learner types the hanzi for the meaning-to-hanzi cards.
 */
export function StudyScreen({ deckId, mode = "flip" }: { deckId?: string; mode?: "flip" | "type" }) {
  const app = useApp();
  const [error, setError] = useState<StudyError | null>(null);
  const [type, setType] = useState<WordType>();
  useEffect(() => app?.endSession, [app]);
  if (!app) return <p className="text-stone-500">Đang tải…</p>;

  const deck = deckId ? app.getDeck(deckId) : undefined;
  if (deckId && !deck) return <p>Không tìm thấy bộ thẻ này.</p>;
  const typing = mode === "type";
  const { current, remaining, canSkip } = app.studySession(deckId, type, typing ? "recall" : undefined);

  return (
    <div className="flex flex-col gap-4">
      <Link href={deck ? `/decks/${deck.id}` : "/"} className="self-start text-sm text-red-700 underline">
        ← Dừng học
      </Link>
      <header className="flex items-baseline justify-between gap-3">
        <h1 className="min-w-0 truncate text-xl font-semibold">{deck ? deck.name : "Tất cả bộ thẻ"}</h1>
        <p className="shrink-0 text-sm text-stone-500">Còn {remaining} thẻ</p>
      </header>
      <TypeFilter value={type} onChange={setType} />
      {error && (
        <p role="alert" className={errorClass}>
          {studyErrorMessages[error]}
        </p>
      )}
      {current && typing ? (
        <TypeCardView
          key={`${current.card.id}:${current.direction}:${current.card.reviews?.[current.direction]?.reps ?? 0}`}
          studyCard={current}
          onShow={app.showCard}
          onCheck={app.checkHanzi}
          canSkip={canSkip}
          onSkip={() => {
            app.skipCard(deckId, type, "recall");
            setError(null);
          }}
          onRate={(rating) => {
            const result = app.rateCard(current.card.id, current.direction, rating);
            setError(result.ok ? null : result.error);
          }}
        />
      ) : current ? (
        <StudyCardView
          // A new key for every question, so it starts face down.
          key={`${current.card.id}:${current.direction}:${current.card.reviews?.[current.direction]?.reps ?? 0}`}
          studyCard={current}
          onShow={app.showCard}
          onCheck={app.checkPinyin}
          canSkip={canSkip}
          onSkip={() => {
            app.skipCard(deckId, type);
            setError(null);
          }}
          onRate={(rating) => {
            const result = app.rateCard(current.card.id, current.direction, rating);
            setError(result.ok ? null : result.error);
          }}
        />
      ) : typing ? (
        <p>
          Chưa có thẻ nào để gõ. Hãy{" "}
          <Link href={deck ? `/decks/${deck.id}/study` : "/study"} className="text-red-700 underline">
            học lật thẻ
          </Link>{" "}
          trước.
        </p>
      ) : type ? (
        <p>Không còn từ loại {type} nào để học lúc này.</p>
      ) : (
        <p>
          Bạn đã học xong. Hẹn gặp lại!
          {app.dailyStreak() > 0 && ` Chuỗi ngày học: ${app.dailyStreak()} ngày.`}
        </p>
      )}
    </div>
  );
}
