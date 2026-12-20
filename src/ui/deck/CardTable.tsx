import type { App } from "@/core/app";
import type { Card } from "@/core/types";
import { CardRow } from "./CardRow";
import { columns } from "./columns";

/** A table on wide screens; on phones each row stacks into a labelled block. */
interface Props {
  app: App;
  cards: Card[];
  nextReview: (card: Card) => string;
  onDelete: (card: Card) => void;
}

export function CardTable({ app, cards, nextReview, onDelete }: Props) {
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
          <th scope="col" className="px-2 py-2">
            <span className="sr-only">Thao tác</span>
          </th>
        </tr>
      </thead>
      <tbody className="flex flex-col gap-3 sm:table-row-group">
        {cards.map((card) => (
          <CardRow
            key={card.id}
            app={app}
            card={card}
            nextReview={nextReview(card)}
            onDelete={() => onDelete(card)}
          />
        ))}
      </tbody>
    </table>
  );
}
