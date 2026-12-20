"use client";

import { useRef, useState, type FormEvent } from "react";
import type { App } from "@/core/app";
import type { CardError } from "@/core/cards";
import type { WordType } from "@/core/types";
import { cardErrorMessages } from "../messages";
import { errorClass, inputClass, primaryButtonClass } from "../styles";
import { TypePicker } from "./TypePicker";

const blank = { hanzi: "", meaning: "", wordTypes: [] as WordType[], example: "" };

export function AddCardForm({ app, deckId }: { app: App; deckId: string }) {
  const [fields, setFields] = useState(blank);
  /** `null` until the learner edits it: the field then follows the hanzi. */
  const [editedPinyin, setEditedPinyin] = useState<string | null>(null);
  const [error, setError] = useState<CardError | null>(null);
  const hanziRef = useRef<HTMLInputElement>(null);
  const pinyin = editedPinyin ?? app.suggestPinyin(fields.hanzi);

  const bind = (name: Exclude<keyof typeof blank, "wordTypes">) => ({
    name,
    value: fields[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      setFields({ ...fields, [name]: event.target.value }),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = app.addCard(deckId, { ...fields, pinyin });
    setError(result.ok ? null : result.error);
    if (result.ok) {
      setFields(blank);
      setEditedPinyin(null);
    }
    hanziRef.current?.focus();
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4">
      <h2 className="font-medium">Thêm từ</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Chữ Hán">
          <input ref={hanziRef} lang="zh-Hans" autoComplete="off" className={inputClass} {...bind("hanzi")} />
        </Field>
        <Field label="Nghĩa tiếng Việt">
          <input className={inputClass} {...bind("meaning")} />
        </Field>
        <Field label="Pinyin (tự động điền)">
          <input
            name="pinyin"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={pinyin}
            onChange={(event) => setEditedPinyin(event.target.value)}
            // Left empty, the field goes back to following the hanzi.
            onBlur={() => editedPinyin === "" && setEditedPinyin(null)}
            className={inputClass}
          />
        </Field>
        {/* Not a `Field`: each toggle has a label of its own. */}
        <div className="flex flex-col gap-1 text-sm text-stone-600">
          Loại từ (không bắt buộc)
          <TypePicker value={fields.wordTypes} onChange={(wordTypes) => setFields({ ...fields, wordTypes })} />
        </div>
        <div className="sm:col-span-2">
          <Field label="Câu ví dụ (không bắt buộc)">
            <input lang="zh-Hans" className={inputClass} {...bind("example")} />
          </Field>
        </div>
      </div>
      {error && (
        <p role="alert" className={errorClass}>
          {cardErrorMessages[error]}
        </p>
      )}
      <button type="submit" className={`${primaryButtonClass} sm:self-start`}>
        Thêm từ
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm text-stone-600">
      {label}
      <span className="text-stone-900">{children}</span>
    </label>
  );
}
