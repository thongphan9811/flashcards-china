import type { CardEditError } from "@/core/cardEditing";
import type { CardError } from "@/core/cards";
import type { DeckError } from "@/core/decks";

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

export const cardEditErrorMessages: Record<CardEditError, string> = {
  ...cardErrorMessages,
  "card-not-found": "Không tìm thấy thẻ này.",
};
