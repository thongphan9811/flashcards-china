"use client";

import { useEffect, useEffectEvent, useState } from "react";
import type { CardEditError, DeletedCard } from "@/core/cardEditing";
import { cardEditErrorMessages } from "../messages";
import { secondaryButtonClass } from "../styles";

const SHOWN_FOR_MS = 6000;

/** A notice at the bottom of the screen that goes away by itself. */
export function UndoDelete({ deleted, onClose }: { deleted: DeletedCard; onClose: () => void }) {
  const [error, setError] = useState<CardEditError | null>(null);
  const close = useEffectEvent(onClose);

  useEffect(() => {
    const timer = setTimeout(() => close(), SHOWN_FOR_MS);
    return () => clearTimeout(timer);
  }, [error]);

  function undo() {
    const result = deleted.undo();
    if (result.ok) onClose();
    else setError(result.error);
  }

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-10 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-stone-300 bg-white p-3 shadow-lg"
    >
      <p className="min-w-0 break-words">
        {error ? cardEditErrorMessages[error] : `Đã xóa “${deleted.card.hanzi}”.`}
      </p>
      {!error && (
        <button type="button" onClick={undo} className={secondaryButtonClass}>
          Hoàn tác
        </button>
      )}
    </div>
  );
}
