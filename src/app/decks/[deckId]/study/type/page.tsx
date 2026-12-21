import { StudyScreen } from "@/ui/study/StudyScreen";

export default async function DeckTypeStudyPage({ params }: PageProps<"/decks/[deckId]/study/type">) {
  const { deckId } = await params;
  return <StudyScreen deckId={deckId} mode="type" />;
}
