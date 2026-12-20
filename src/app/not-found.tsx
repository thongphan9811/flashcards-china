import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-xl font-semibold">Không tìm thấy trang</h1>
      <Link href="/" className="text-red-700 underline">
        Về danh sách bộ thẻ
      </Link>
    </div>
  );
}
