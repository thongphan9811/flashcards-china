"use client";

import { useState } from "react";
import type { App } from "@/core/app";
import type { DeckSummary } from "@/core/decks";
import { secondaryButtonClass } from "../styles";
import { DeckNameForm } from "./DeckNameForm";

export function DeckRow({ app, deck }: { app: App; deck: DeckSummary }) {
  const [renaming, setRenaming] = useState(false);

  return (
    <li className="rounded-xl border border-stone-200 bg-white p-4">
      {renaming ? (
        <DeckNameForm
          label="Tên bộ thẻ"
          submitLabel="Lưu"
          initialName={deck.name}
          onSubmit={(name) => {
            const result = app.renameDeck(deck.id, name);
            if (result.ok) setRenaming(false);
            return result;
          }}
          onCancel={() => setRenaming(false)}
        />
      ) : (
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate font-medium">{deck.name}</h2>
            <p className="text-sm text-stone-500">{deck.wordCount} từ</p>
          </div>
          <button type="button" onClick={() => setRenaming(true)} className={secondaryButtonClass}>
            Đổi tên
          </button>
        </div>
      )}
    </li>
  );
}
