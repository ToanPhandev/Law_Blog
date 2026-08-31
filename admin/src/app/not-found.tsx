import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center text-center px-4 bg-white dark:bg-slate-950 transition-colors">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-50 mb-2">404 - Trang không tồn tại</h2>
      <p className="text-gray-500 dark:text-slate-400 mb-6">Xin lỗi, chúng tôi không thể tìm thấy trang bạn đang yêu cầu.</p>
      <Link href="/" className="bg-[#1E3A8A] dark:bg-blue-500 text-white px-5 py-2 rounded-md hover:bg-[#152C69] dark:hover:bg-blue-600 transition">
        Quay lại Trang chủ
      </Link>
    </div>
  );
}
