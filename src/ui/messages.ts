import type { BackupError } from "@/core/backup";
import type { CardEditError } from "@/core/cardEditing";
import type { CardError } from "@/core/cards";
import type { DeckError } from "@/core/decks";
import type { PasteProblem } from "@/core/paste";
import type { SettingsError } from "@/core/settings";
import type { NextReview, StudyError } from "@/core/study";
import { WORD_TYPES, type LocalDate } from "@/core/types";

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
  "unknown-type": `Loại từ không hợp lệ. Dùng: ${WORD_TYPES.join(", ")}.`,
  repeated: "Lặp lại trong danh sách dán, sẽ bỏ qua.",
};

export const studyErrorMessages: Record<StudyError, string> = {
  "card-not-found": "Không tìm thấy thẻ này.",
  "sibling-held": "Chiều còn lại của từ này đã được hỏi hôm nay.",
};

export const settingsErrorMessages: Record<SettingsError, string> = {
  "limit-invalid": "Hãy nhập một số nguyên từ 0 trở lên.",
};

export const backupErrorMessages: Record<BackupError, string> = {
  "not-a-backup": "Tệp này không phải bản sao lưu hợp lệ. Dữ liệu của bạn không thay đổi.",
  "newer-version": "Bản sao lưu này do phiên bản mới hơn tạo ra. Hãy tải lại trang rồi thử lại. Dữ liệu của bạn không thay đổi.",
};

export function dateLabel(date: LocalDate): string {
  return date.split("-").reverse().join("/");
}

export function nextReviewLabel(next: NextReview): string {
  if (next === "new") return "Từ mới";
  if (next === "today") return "Hôm nay";
  return dateLabel(next);
}
