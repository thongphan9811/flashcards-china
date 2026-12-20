import { StudyScreen } from "@/ui/study/StudyScreen";

export default async function DeckStudyPage({ params }: PageProps<"/decks/[deckId]/study">) {
  const { deckId } = await params;
  return <StudyScreen deckId={deckId} />;
}
