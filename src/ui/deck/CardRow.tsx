import type { Card } from "@/core/types";
import { columns } from "./columns";

export function CardRow({ card, nextReview }: { card: Card; nextReview: string }) {
  return (
    <tr className="block rounded-xl border border-stone-200 bg-white p-3 sm:table-row sm:rounded-none sm:border-x-0 sm:border-b-0">
      {columns.map((column) => (
        <td
          key={column.key}
          className={`flex gap-3 py-0.5 sm:table-cell sm:px-2 sm:py-2 sm:align-top ${card[column.key] ? "" : "max-sm:hidden"}`}
        >
          <span aria-hidden className="w-20 shrink-0 text-sm text-stone-500 sm:hidden">
            {column.label}
          </span>
          <span lang={column.lang} className={`min-w-0 break-words [overflow-wrap:anywhere] ${column.className ?? ""}`}>
            {card[column.key]}
          </span>
        </td>
      ))}
      <td className="flex gap-3 py-0.5 sm:table-cell sm:px-2 sm:py-2 sm:align-top">
        <span aria-hidden className="w-20 shrink-0 text-sm text-stone-500 sm:hidden">
          Ôn tiếp
        </span>
        <span className="text-sm">{nextReview}</span>
      </td>
    </tr>
  );
}
