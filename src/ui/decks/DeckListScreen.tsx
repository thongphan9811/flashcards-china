"use client";

import { useApp } from "../useApp";
import { DeckNameForm } from "./DeckNameForm";
import { DeckRow } from "./DeckRow";

export function DeckListScreen() {
  const app = useApp();
  if (!app) return <p className="text-stone-500">Đang tải…</p>;
  const decks = app.listDecks();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Bộ thẻ của bạn</h1>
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
    </div>
  );
}
