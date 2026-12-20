"use client";

import { useState, type FormEvent } from "react";
import type { App } from "@/core/app";
import type { SettingsError } from "@/core/settings";
import { settingsErrorMessages } from "../messages";
import { errorClass, inputClass, secondaryButtonClass } from "../styles";

export function NewWordLimitForm({ app }: { app: App }) {
  /** `null` while untouched, so the field follows the saved value. */
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<SettingsError | null>(null);
  const [saved, setSaved] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    // `Number("")` is 0, which would silently pause new words.
    const result = app.setNewWordsPerDay(draft?.trim() === "" ? Number.NaN : Number(draft ?? app.newWordsPerDay()));
    setError(result.ok ? null : result.error);
    setSaved(result.ok);
    if (result.ok) setDraft(null);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-2">
      <label htmlFor="new-words-per-day" className="text-sm text-stone-600">
        Số từ mới mỗi ngày (tính chung mọi bộ thẻ)
      </label>
      <div className="flex gap-2">
        <input
          id="new-words-per-day"
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          value={draft ?? app.newWordsPerDay()}
          onChange={(event) => {
            setDraft(event.target.value);
            setSaved(false);
          }}
          className={`${inputClass} max-w-32`}
        />
        <button type="submit" className={secondaryButtonClass}>
          Lưu
        </button>
      </div>
      {error && (
        <p role="alert" className={errorClass}>
          {settingsErrorMessages[error]}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm text-green-700">
          Đã lưu.
        </p>
      )}
    </form>
  );
}
