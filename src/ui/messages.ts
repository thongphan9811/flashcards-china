import type { CardError } from "@/core/cards";
import type { DeckError } from "@/core/decks";
import type { NextReview, StudyError } from "@/core/study";

export const deckErrorMessages: Record<DeckError, string> = {
  "name-required": "Hãy nhập tên bộ thẻ.",
  "deck-not-found": "Không tìm thấy bộ thẻ này.",
};

export const cardErrorMessages: Record<CardError, string> = {
  "deck-not-found": "Không tìm thấy bộ thẻ này.",
  "hanzi-required": "Hãy nhập chữ Hán.",
  "meaning-required": "Hãy nhập nghĩa tiếng Việt.",
  duplicate: "Từ này đã có trong bộ thẻ.",
};

export const studyErrorMessages: Record<StudyError, string> = {
  "card-not-found": "Không tìm thấy thẻ này.",
  "sibling-held": "Chiều còn lại của từ này đã được hỏi hôm nay.",
};

export function nextReviewLabel(next: NextReview): string {
  if (next === "new") return "Từ mới";
  if (next === "today") return "Hôm nay";
  return next.split("-").reverse().join("/");
}
