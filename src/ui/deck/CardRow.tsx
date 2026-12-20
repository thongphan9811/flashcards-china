"use client";

import { useId, useState, type FormEvent } from "react";
import type { App } from "@/core/app";
import type { CardEditError } from "@/core/cardEditing";
import type { CardFields } from "@/core/cards";
import type { Card } from "@/core/types";
import { cardEditErrorMessages } from "../messages";
import { errorClass, inputClass, primaryButtonClass, secondaryButtonClass } from "../styles";
import { columns } from "./columns";
import { TypePicker } from "./TypePicker";

const rowClass =
  "block rounded-xl border border-stone-200 bg-white p-3 sm:table-row sm:rounded-none sm:border-x-0 sm:border-b-0";
const cellClass = "flex gap-3 py-0.5 sm:table-cell sm:px-2 sm:py-2 sm:align-top";
const rowButtonClass = `${secondaryButtonClass} text-sm`;

interface Props {
  app: App;
  card: Card;
  nextReview: string;
  onDelete: () => void;
}

export function CardRow({ app, card, nextReview, onDelete }: Props) {
  /** `null` while the row is only being shown. */
  const [draft, setDraft] = useState<CardFields | null>(null);
  /** As in the add form: `null` means pinyin follows the hanzi. */
  const [editedPinyin, setEditedPinyin] = useState<string | null>(null);
  const [error, setError] = useState<CardEditError | null>(null);
  const formId = useId();
  const values: CardFields | null = draft && { ...draft, pinyin: editedPinyin ?? app.suggestPinyin(draft.hanzi) };

  function edit() {
    const { hanzi, meaning, pinyin, wordTypes, example } = card;
    setDraft({ hanzi, meaning, pinyin, wordTypes, example });
    setEditedPinyin(pinyin === app.suggestPinyin(hanzi) ? null : pinyin);
    setError(null);
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!values) return;
    const result = app.updateCard(card.id, values);
    if (result.ok) setDraft(null);
    else setError(result.error);
  }

  return (
    <tr className={rowClass} onKeyDown={(event) => event.key === "Escape" && setDraft(null)}>
      {columns.map((column) => {
        const key = column.key;
        // Word types are picked rather than typed, so they get their own editor.
        const editing = values && key !== "wordTypes" ? key : null;
        const picking = draft && key === "wordTypes";
        const shown = key === "wordTypes" ? card.wordTypes.join(", ") : card[key];
        return (
          <td key={key} className={`${cellClass} ${editing || picking || shown ? "" : "max-sm:hidden"}`}>
            <span aria-hidden className="w-20 shrink-0 text-sm text-stone-500 sm:hidden">
              {column.label}
            </span>
            {picking ? (
              <TypePicker value={draft.wordTypes} onChange={(wordTypes) => setDraft({ ...draft, wordTypes })} />
            ) : editing ? (
              <input
                form={formId}
                aria-label={column.label}
                lang={column.lang}
                autoFocus={editing === "hanzi"}
                autoComplete="off"
                autoCapitalize="none"
                value={values![editing]}
                onChange={(event) =>
                  editing === "pinyin"
                    ? setEditedPinyin(event.target.value)
                    : setDraft({ ...draft!, [editing]: event.target.value })
                }
                onBlur={() => editing === "pinyin" && editedPinyin === "" && setEditedPinyin(null)}
                className={`${inputClass} sm:px-2`}
              />
            ) : (
              <span lang={column.lang} className={`min-w-0 break-words [overflow-wrap:anywhere] ${column.className ?? ""}`}>
                {shown}
              </span>
            )}
          </td>
        );
      })}
      <td className="flex gap-3 py-0.5 sm:table-cell sm:px-2 sm:py-2 sm:align-top">
        <span aria-hidden className="w-20 shrink-0 text-sm text-stone-500 sm:hidden">
          Ôn tiếp
        </span>
        <span className="text-sm">{nextReview}</span>
      </td>
      <td className={`${cellClass} max-sm:mt-2 sm:w-px`}>
        <form id={formId} onSubmit={save} className="flex flex-wrap gap-2 sm:flex-col">
          {draft ? (
            <>
              <button key="save" type="submit" className={`${primaryButtonClass} text-sm`}>
                Lưu
              </button>
              <button key="cancel" type="button" onClick={() => setDraft(null)} className={rowButtonClass}>
                Hủy
              </button>
            </>
          ) : (
            <>
              <button key="edit" type="button" onClick={edit} className={rowButtonClass}>
                Sửa
              </button>
              <button key="delete" type="button" onClick={onDelete} className={rowButtonClass}>
                Xóa
              </button>
            </>
          )}
        </form>
        {draft && error && (
          <p role="alert" className={`${errorClass} mt-2`}>
            {cardEditErrorMessages[error]}
          </p>
        )}
      </td>
    </tr>
  );
}
