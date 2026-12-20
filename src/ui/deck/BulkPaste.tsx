"use client";

import { useState, type FormEvent } from "react";
import type { App } from "@/core/app";
import type { PasteRow } from "@/core/paste";
import { WORD_TYPES } from "@/core/types";
import { pasteProblemMessages } from "../messages";
import { errorClass, inputClass, primaryButtonClass, secondaryButtonClass } from "../styles";

const columns = [
  { key: "hanzi", label: "Chữ Hán", lang: "zh-Hans" },
  { key: "pinyin", label: "Pinyin" },
  { key: "meaning", label: "Nghĩa" },
  { key: "wordTypes", label: "Loại từ" },
  { key: "example", label: "Ví dụ", lang: "zh-Hans" },
] as const;

export function BulkPaste({ app, deckId }: { app: App; deckId: string }) {
  const [text, setText] = useState("");
  /** `null` while the learner is still typing or pasting; then the rows being previewed. */
  const [rows, setRows] = useState<PasteRow[] | null>(null);
  const [added, setAdded] = useState<number | null>(null);

  const preview = rows && app.previewPaste(deckId, rows);
  const ready = preview?.filter((item) => !item.problem).length ?? 0;

  const edit = (line: number, changes: Parameters<App["editPasteRow"]>[1]) =>
    setRows((current) => current && current.map((row) => (row.line === line ? app.editPasteRow(row, changes) : row)));

  function showPreview(event: FormEvent) {
    event.preventDefault();
    const parsed = app.parsePaste(text);
    setAdded(null);
    setRows(parsed.length > 0 ? parsed : null);
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const result = app.savePaste(deckId, rows ?? []);
    if (!result.ok) return;
    setAdded(result.value.added);
    setRows(result.value.invalid.length > 0 ? result.value.invalid : null);
    setText("");
  }

  return (
    <details className="rounded-xl border border-stone-200 bg-white p-4">
      <summary className="cursor-pointer font-medium">Dán nhiều từ</summary>
      <div className="mt-3 flex flex-col gap-3">
        {added !== null && (
          <p role="status" className="text-sm text-green-700">
            Đã thêm {added} từ.{rows && " Còn các dòng lỗi dưới đây, hãy sửa rồi lưu."}
          </p>
        )}
        {preview ? (
          <form onSubmit={save} className="flex flex-col gap-3">
            <table className="block w-full text-left sm:table sm:border-collapse">
              <thead className="sr-only sm:not-sr-only sm:table-header-group">
                <tr className="text-sm text-stone-500">
                  {columns.map((column) => (
                    <th key={column.key} scope="col" className="px-1 py-2 font-medium">
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="flex flex-col gap-3 sm:table-row-group">
                {preview.map(({ row, pinyin, problem }) => (
                  <tr
                    key={row.line}
                    className={`block rounded-xl border p-3 sm:table-row sm:rounded-none sm:border-x-0 sm:border-b-0 ${problem ? "border-red-300 bg-red-50" : "border-stone-200"}`}
                  >
                    {columns.map((column) => (
                      <td key={column.key} className="flex items-center gap-2 py-0.5 sm:table-cell sm:px-1 sm:py-1 sm:align-top">
                        <span aria-hidden className="w-20 shrink-0 text-sm text-stone-500 sm:hidden">
                          {column.label}
                        </span>
                        <input
                          aria-label={`${column.label}, dòng ${row.line}`}
                          aria-invalid={problem !== null}
                          lang={"lang" in column ? column.lang : undefined}
                          autoComplete="off"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          value={column.key === "pinyin" ? pinyin : row[column.key]}
                          onChange={(event) => edit(row.line, { [column.key]: event.target.value })}
                          // Left empty, pinyin goes back to following the hanzi.
                          onBlur={() => column.key === "pinyin" && row.pinyin === "" && edit(row.line, { pinyin: undefined })}
                          className={inputClass}
                        />
                        {/* Under the hanzi, so the message stays in its row at every width. */}
                        {column.key === "hanzi" && problem && (
                          <span className={`hidden sm:mt-1 sm:block ${errorClass}`}>{pasteProblemMessages[problem]}</span>
                        )}
                      </td>
                    ))}
                    {problem && <td className={`block pt-1 sm:hidden ${errorClass}`}>{pasteProblemMessages[problem]}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-sm text-stone-600">
              Sẽ lưu {ready} trên {preview.length} dòng. Dòng có ghi chú màu đỏ sẽ không được lưu.
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={ready === 0} className={`${primaryButtonClass} disabled:opacity-50`}>
                Lưu {ready} từ
              </button>
              <button type="button" onClick={() => setRows(null)} className={secondaryButtonClass}>
                {text ? "Quay lại" : "Bỏ các dòng này"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={showPreview} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-sm text-stone-600">
              Mỗi dòng một từ: chữ Hán | nghĩa | loại từ | ví dụ (hai phần đầu là bắt buộc). Loại từ: {WORD_TYPES.join(", ")}; cách nhau bằng dấu phẩy. Có thể dán từ bảng tính.
              <textarea
                rows={6}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder={"学习 | học tập | v, n | 我学习中文。\n书 | sách"}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className={`${inputClass} text-stone-900`}
              />
            </label>
            <button type="submit" disabled={!text.trim()} className={`${primaryButtonClass} disabled:opacity-50 sm:self-start`}>
              Xem trước
            </button>
          </form>
        )}
      </div>
    </details>
  );
}
