"use client";

import { useState } from "react";
import type { App } from "@/core/app";
import type { DeletedCard } from "@/core/cardEditing";
import type { Card } from "@/core/types";
import { nextReviewLabel } from "../messages";
import { inputClass } from "../styles";
import { CardTable } from "./CardTable";
import { UndoDelete } from "./UndoDelete";

/** The deck's card table, with its search box and the Undo for a deleted card. */
export function CardSection({ app, deckId }: { app: App; deckId: string }) {
  const [query, setQuery] = useState("");
  const [deleted, setDeleted] = useState<DeletedCard | null>(null);
  const total = app.listCards(deckId).length;
  const cards = app.searchCards(deckId, query);
  const nextReviews = app.nextReviews(deckId);

  function remove(card: Card) {
    const result = app.deleteCard(card.id);
    if (result.ok) setDeleted(result.value);
  }

  return (
    <div className="flex flex-col gap-3">
      {total > 0 && (
        <input
          type="search"
          aria-label="Tìm trong bộ thẻ"
          placeholder="Tìm trong bộ thẻ"
          autoCapitalize="none"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={inputClass}
        />
      )}
      {cards.length > 0 ? (
        <CardTable
          app={app}
          cards={cards}
          nextReview={(card) => nextReviewLabel(nextReviews.get(card.id) ?? "new")}
          onDelete={remove}
        />
      ) : (
        <p className="text-stone-500">{total === 0 ? "Bộ thẻ này chưa có từ nào." : "Không tìm thấy từ nào."}</p>
      )}
      {deleted && <UndoDelete key={deleted.card.id} deleted={deleted} onClose={() => setDeleted(null)} />}
    </div>
  );
}
