import { WORD_TYPES, type WordType } from "@/core/types";
import { inputClass } from "./styles";

/** Narrows a list or a session to one word type; `undefined` means every word. */
export function TypeFilter({ value, onChange }: { value?: WordType; onChange: (value?: WordType) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-stone-600">
      <span className="shrink-0">Loại từ</span>
      <select
        value={value ?? ""}
        onChange={(event) => onChange(WORD_TYPES.find((type) => type === event.target.value))}
        className={`${inputClass} text-stone-900`}
      >
        <option value="">Tất cả</option>
        {WORD_TYPES.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>
    </label>
  );
}
