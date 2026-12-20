import type { CardFields } from "@/core/cards";

export const columns: { key: keyof CardFields; label: string; lang?: string; className?: string }[] = [
  { key: "hanzi", label: "Chữ Hán", lang: "zh-Hans", className: "text-xl" },
  { key: "pinyin", label: "Pinyin" },
  { key: "meaning", label: "Nghĩa" },
  { key: "wordTypes", label: "Loại từ" },
  { key: "example", label: "Ví dụ", lang: "zh-Hans" },
];
