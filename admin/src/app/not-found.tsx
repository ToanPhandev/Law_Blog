import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center text-center px-4 bg-white dark:bg-[#080e15] transition-colors">
      <h2 className="font-serif text-2xl font-bold text-[#0f2942] dark:text-slate-50 mb-2">404 - Trang không tồn tại</h2>
      <p className="text-gray-500 dark:text-slate-400 mb-6">Xin lỗi, chúng tôi không thể tìm thấy trang bạn đang yêu cầu.</p>
      <Link href="/" className="bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] px-5 py-2.5 rounded-lg font-semibold transition shadow-xs">
        Quay lại Trang chủ
      </Link>
    </div>
  );
}
