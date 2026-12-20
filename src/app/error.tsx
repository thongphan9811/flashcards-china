"use client";

import { secondaryButtonClass } from "@/ui/styles";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="text-xl font-semibold">Đã xảy ra lỗi</h1>
      <p>Không đọc được dữ liệu đã lưu. Dữ liệu của bạn chưa bị thay đổi.</p>
      <button type="button" onClick={reset} className={secondaryButtonClass}>
        Thử lại
      </button>
    </div>
  );
}
