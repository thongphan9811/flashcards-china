"use client";

import Link from "next/link";
import { BackupSection } from "../backup/BackupSection";
import { NewWordLimitForm } from "../settings/NewWordLimitForm";
import { primaryButtonClass, secondaryButtonClass } from "../styles";
import { useApp } from "../useApp";
import { DeckNameForm } from "./DeckNameForm";
import { DeckRow } from "./DeckRow";

export function DeckListScreen() {
  const app = useApp();
  if (!app) return <p className="text-stone-500">Đang tải…</p>;
  const decks = app.listDecks();
  const due = app.studySession().remaining;
  const typing = app.studySession(undefined, undefined, "recall").remaining;
  const streak = app.dailyStreak();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold">Bộ thẻ của bạn</h1>
        <p className="text-sm text-stone-500">Chuỗi ngày học: {streak} ngày</p>
      </header>
      {(due > 0 || typing > 0) && (
        <div className="flex flex-wrap gap-2">
          {due > 0 && (
            <Link href="/study" className={primaryButtonClass}>
              Học tất cả ({due})
            </Link>
          )}
          {typing > 0 && (
            <Link href="/study/type" className={secondaryButtonClass}>
              Gõ chữ Hán
            </Link>
          )}
        </div>
      )}
      <DeckNameForm label="Tên bộ thẻ mới" submitLabel="Tạo bộ thẻ" onSubmit={app.createDeck} />
      {decks.length === 0 ? (
        <p className="text-stone-500">Chưa có bộ thẻ nào. Hãy tạo bộ thẻ đầu tiên.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {decks.map((deck) => (
            <DeckRow key={deck.id} app={app} deck={deck} />
          ))}
        </ul>
      )}
      <NewWordLimitForm app={app} />
      <BackupSection app={app} />
    </div>
  );
}
