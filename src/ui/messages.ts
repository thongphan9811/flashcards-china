import type { CardEditError } from "@/core/cardEditing";
import type { CardError } from "@/core/cards";
import type { DeckError } from "@/core/decks";
import type { PasteProblem } from "@/core/paste";
import type { SettingsError } from "@/core/settings";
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

export const cardEditErrorMessages: Record<CardEditError, string> = {
  ...cardErrorMessages,
  "card-not-found": "Không tìm thấy thẻ này.",
};

export const pasteProblemMessages: Record<PasteProblem, string> = {
  "hanzi-required": "Thiếu chữ Hán.",
  "meaning-required": "Thiếu nghĩa tiếng Việt.",
  "too-many-fields": "Dòng có hơn 4 phần. Hãy kiểm tra và sửa.",
  duplicate: "Đã có trong bộ thẻ, sẽ bỏ qua.",
  repeated: "Lặp lại trong danh sách dán, sẽ bỏ qua.",
};

export const studyErrorMessages: Record<StudyError, string> = {
  "card-not-found": "Không tìm thấy thẻ này.",
  "sibling-held": "Chiều còn lại của từ này đã được hỏi hôm nay.",
};

export const settingsErrorMessages: Record<SettingsError, string> = {
  "limit-invalid": "Hãy nhập một số nguyên từ 0 trở lên.",
};

export function nextReviewLabel(next: NextReview): string {
  if (next === "new") return "Từ mới";
  if (next === "today") return "Hôm nay";
  return next.split("-").reverse().join("/");
}
