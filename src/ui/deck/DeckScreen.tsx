"use client";

import Link from "next/link";
import { nextReviewLabel } from "../messages";
import { primaryButtonClass } from "../styles";
import { useApp } from "../useApp";
import { AddCardForm } from "./AddCardForm";
import { CardTable } from "./CardTable";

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
          {deck.dueCount > 0 && (
            <Link href={`/decks/${deck.id}/study`} className={`${primaryButtonClass} self-start`}>
              Học bộ thẻ này
            </Link>
          )}
          <AddCardForm key={deck.id} app={app} deckId={deck.id} />
          <CardTable
            cards={app.listCards(deck.id)}
            nextReview={(card) => nextReviewLabel(app.nextReview(card.id))}
          />
        </>
      ) : (
        <p>Không tìm thấy bộ thẻ này.</p>
      )}
    </div>
  );
}
