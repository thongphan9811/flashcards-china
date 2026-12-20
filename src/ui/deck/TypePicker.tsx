import { WORD_TYPES, type WordType } from "@/core/types";

/** One toggle per word type; any number may be on. */
export function TypePicker({ value, onChange }: { value: WordType[]; onChange: (value: WordType[]) => void }) {
  return (
    <span role="group" aria-label="Loại từ" className="flex min-w-0 flex-wrap gap-1">
      {WORD_TYPES.map((type) => (
        <label
          key={type}
          className="cursor-pointer rounded-lg border border-stone-300 bg-white px-2 py-1 text-sm text-stone-900 has-checked:border-red-700 has-checked:bg-red-700 has-checked:text-white has-focus-visible:outline-2"
        >
          <input
            type="checkbox"
            className="sr-only"
            checked={value.includes(type)}
            onChange={(event) =>
              onChange(event.target.checked ? [...value, type] : value.filter((other) => other !== type))
            }
          />
          {type}
        </label>
      ))}
    </span>
  );
}
