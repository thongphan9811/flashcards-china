"use client";

import Link from "next/link";
import { useState } from "react";
import type { App } from "@/core/app";
import type { DeckSummary } from "@/core/decks";
import { primaryButtonClass, secondaryButtonClass } from "../styles";
import { DeckNameForm } from "./DeckNameForm";

export function DeckRow({ app, deck }: { app: App; deck: DeckSummary }) {
  const [renaming, setRenaming] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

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
      ) : confirmingDelete ? (
        <div role="alertdialog" aria-label="Xóa bộ thẻ" className="flex flex-col gap-3">
          <p className="break-words">
            Xóa bộ thẻ “{deck.name}” và {deck.wordCount} từ trong đó? Không thể hoàn tác.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => app.deleteDeck(deck.id)} className={primaryButtonClass}>
              Xóa bộ thẻ
            </button>
            <button type="button" autoFocus onClick={() => setConfirmingDelete(false)} className={secondaryButtonClass}>
              Hủy
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <Link href={`/decks/${deck.id}`} className="min-w-0 flex-1">
            <h2 className="truncate font-medium">{deck.name}</h2>
            <p className="text-sm text-stone-500">
              {deck.wordCount} từ · {deck.dueCount} cần học
            </p>
          </Link>
          {deck.dueCount > 0 && (
            <Link href={`/decks/${deck.id}/study`} className={primaryButtonClass}>
              Học
            </Link>
          )}
          {deck.typingCount > 0 && (
            <Link href={`/decks/${deck.id}/study/type`} className={secondaryButtonClass}>
              Gõ chữ Hán
            </Link>
          )}
          <button type="button" onClick={() => setRenaming(true)} className={secondaryButtonClass}>
            Đổi tên
          </button>
          <button type="button" onClick={() => setConfirmingDelete(true)} className={secondaryButtonClass}>
            Xóa
          </button>
        </div>
      )}
    </li>
  );
}
