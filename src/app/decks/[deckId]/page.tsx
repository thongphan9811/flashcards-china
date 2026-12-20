import { DeckScreen } from "@/ui/deck/DeckScreen";

export default async function DeckPage({ params }: PageProps<"/decks/[deckId]">) {
  const { deckId } = await params;
  return <DeckScreen deckId={deckId} />;
}
