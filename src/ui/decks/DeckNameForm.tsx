"use client";

import { useState, type FormEvent } from "react";
import type { DeckError } from "@/core/decks";
import type { Result } from "@/core/result";
import { deckErrorMessages } from "../messages";
import { errorClass, inputClass, primaryButtonClass, secondaryButtonClass } from "../styles";

interface Props {
  label: string;
  submitLabel: string;
  initialName?: string;
  onSubmit: (name: string) => Result<unknown, DeckError>;
  onCancel?: () => void;
}

export function DeckNameForm({ label, submitLabel, initialName = "", onSubmit, onCancel }: Props) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<DeckError | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = onSubmit(name);
    setError(result.ok ? null : result.error);
    if (result.ok) setName("");
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <input
          aria-label={label}
          placeholder={label}
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoFocus={Boolean(onCancel)}
          className={`${inputClass} flex-1 basis-40`}
        />
        <button type="submit" className={primaryButtonClass}>
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={secondaryButtonClass}>
            Hủy
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className={errorClass}>
          {deckErrorMessages[error]}
        </p>
      )}
    </form>
  );
}
