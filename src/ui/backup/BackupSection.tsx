"use client";

import { useState, type ChangeEvent } from "react";
import type { App } from "@/core/app";
import type { BackupError, BackupSummary } from "@/core/backup";
import { backupErrorMessages, dateLabel } from "../messages";
import { errorClass, inputClass, primaryButtonClass, secondaryButtonClass } from "../styles";

function download({ name, contents }: ReturnType<App["exportBackup"]>) {
  const url = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // Not at once: some browsers have not started reading the file yet.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function BackupSection({ app }: { app: App }) {
  /** A checked file waiting for the learner to confirm. */
  const [pending, setPending] = useState<(BackupSummary & { contents: string }) | null>(null);
  const [error, setError] = useState<BackupError | null>(null);
  const [restored, setRestored] = useState(false);

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    // A file that cannot be read counts as an invalid one.
    const contents = await file.text().catch(() => "");
    // Cleared so that choosing the same file again is noticed.
    input.value = "";
    const result = app.checkBackup(contents);
    setRestored(false);
    setError(result.ok ? null : result.error);
    setPending(result.ok ? { ...result.value, contents } : null);
  }

  function replace(contents: string) {
    const result = app.importBackup(contents);
    setError(result.ok ? null : result.error);
    setRestored(result.ok);
    setPending(null);
  }

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4">
      <h2 className="font-medium">Sao lưu</h2>
      <p className="text-sm text-stone-600">
        Dữ liệu chỉ nằm trong trình duyệt này. Hãy tải bản sao lưu để không bị mất, hoặc để chuyển sang máy khác.
      </p>
      <button type="button" onClick={() => download(app.exportBackup())} className={`${secondaryButtonClass} self-start`}>
        Tải bản sao lưu
      </button>
      {pending ? (
        <div role="alertdialog" aria-label="Khôi phục bản sao lưu" className="flex flex-col gap-3">
          <p>
            Bản sao lưu ngày {dateLabel(pending.exportedOn)} có {pending.deckCount} bộ thẻ và {pending.cardCount} từ.
            Toàn bộ dữ liệu hiện tại sẽ bị thay thế, không gộp. Không thể hoàn tác.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => replace(pending.contents)} className={primaryButtonClass}>
              Thay thế dữ liệu
            </button>
            <button type="button" autoFocus onClick={() => setPending(null)} className={secondaryButtonClass}>
              Hủy
            </button>
          </div>
        </div>
      ) : (
        <label className="flex flex-col gap-1 text-sm text-stone-600">
          Khôi phục từ bản sao lưu
          {/* The native button text follows the browser's language, so it is hidden. */}
          <input type="file" accept=".json,application/json" onChange={choose} className="peer sr-only" />
          <span
            className={`${inputClass} cursor-pointer text-center text-stone-900 hover:bg-stone-100 peer-focus-visible:border-red-700 sm:self-start`}
          >
            Chọn tệp…
          </span>
        </label>
      )}
      {error && (
        <p role="alert" className={errorClass}>
          {backupErrorMessages[error]}
        </p>
      )}
      {restored && (
        <p role="status" className="text-sm text-green-700">
          Đã khôi phục dữ liệu.
        </p>
      )}
    </section>
  );
}
