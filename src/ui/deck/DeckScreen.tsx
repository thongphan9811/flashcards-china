"use client";

import Link from "next/link";
import { primaryButtonClass, secondaryButtonClass } from "../styles";
import { useApp } from "../useApp";
import { AddCardForm } from "./AddCardForm";
import { BulkPaste } from "./BulkPaste";
import { CardSection } from "./CardSection";

export function DeckScreen({ deckId }: { deckId: string }) {
  const app = useApp();
  if (!app) return <p className="text-stone-500">Đang tải…</p>;
  const deck = app.getDeck(deckId);

  return (
    <div className="flex flex-col gap-6">
      <Link href="/" className="self-start text-sm text-red-700 underline">
        ← Danh sách bộ thẻ
      </Link>
      {deck ? (
        <>
          <header>
            <h1 className="break-words text-2xl font-semibold">{deck.name}</h1>
            <p className="text-sm text-stone-500">
              {deck.wordCount} từ · {deck.dueCount} cần học
            </p>
          </header>
          {(deck.dueCount > 0 || deck.typingCount > 0) && (
            <div className="flex flex-wrap gap-2">
              {deck.dueCount > 0 && (
                <Link href={`/decks/${deck.id}/study`} className={primaryButtonClass}>
                  Học bộ thẻ này
                </Link>
              )}
              {deck.typingCount > 0 && (
                <Link href={`/decks/${deck.id}/study/type`} className={secondaryButtonClass}>
                  Gõ chữ Hán
                </Link>
              )}
            </div>
          )}
          <AddCardForm key={deck.id} app={app} deckId={deck.id} />
          <BulkPaste key={`paste-${deck.id}`} app={app} deckId={deck.id} />
          <CardSection key={`cards-${deck.id}`} app={app} deckId={deck.id} />
        </>
      ) : (
        <p>Không tìm thấy bộ thẻ này.</p>
      )}
    </div>
  );
}
