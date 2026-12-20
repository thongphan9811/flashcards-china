import type { Card } from "@/core/types";
import { CardRow } from "./CardRow";
import { columns } from "./columns";

/** A table on wide screens; on phones each row stacks into a labelled block. */
export function CardTable({ cards, nextReview }: { cards: Card[]; nextReview: (card: Card) => string }) {
  if (cards.length === 0) return <p className="text-stone-500">Bộ thẻ này chưa có từ nào.</p>;

  return (
    <table className="block w-full text-left sm:table sm:border-collapse">
      <thead className="sr-only sm:not-sr-only sm:table-header-group">
        <tr className="text-sm text-stone-500">
          {columns.map((column) => (
            <th key={column.key} scope="col" className="px-2 py-2 font-medium">
              {column.label}
            </th>
          ))}
          <th scope="col" className="px-2 py-2 font-medium">
            Ôn tiếp theo
          </th>
        </tr>
      </thead>
      <tbody className="flex flex-col gap-3 sm:table-row-group">
        {cards.map((card) => (
          <CardRow key={card.id} card={card} nextReview={nextReview(card)} />
        ))}
      </tbody>
    </table>
  );
}
