"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Scale, ShieldAlert, ShieldCheck, Lock } from "lucide-react";
import { Theme } from "@/components/ui/theme";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { emergencyLockAccountAction } from "@/app/actions/user";

function LockAccountContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [locked, setLocked] = useState(false);

  const handleLock = async () => {
    if (!token) {
      toast.error("Mã bảo mật không hợp lệ hoặc đã bị thiếu.");
      return;
    }

    setLoading(true);
    try {
      const res = await emergencyLockAccountAction(token);
      if (res.success) {
        setLocked(true);
        toast.success("Đã khóa tài khoản thành công.");
      } else {
        toast.error(res.error || "Không thể khóa tài khoản. Vui lòng thử lại.");
      }
    } catch (error) {
      toast.error("Đã có lỗi hệ thống xảy ra.");
    } finally {
      setLoading(false);
    }
  };

  if (locked) {
    return (
      <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl shadow-gray-200/50 dark:shadow-black/20 border border-gray-100 dark:border-slate-800 text-center transition-colors">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/50 flex items-center justify-center">
            <ShieldCheck className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-50 mb-2">
          Tài khoản đã được Khóa an toàn!
        </h2>
        <p className="text-gray-600 dark:text-slate-400 mb-6 text-sm leading-relaxed">
          Mọi quyền truy cập và phiên đăng nhập hiện tại đã bị vô hiệu hóa để
          bảo vệ dữ liệu của bạn. Hãy liên hệ với Ban Quản Trị Hệ Thống
          (Superadmin) khi bạn đã an toàn để được hỗ trợ mở khóa.
        </p>
        <Button onClick={() => router.push("/")} className="w-full">
          Quay về Trang chủ
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#0f1a26] p-8 rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/20 border border-gray-200 dark:border-[#1c2a3a] transition-colors">
      <div className="flex justify-center mb-4">
        <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-950/50 flex items-center justify-center">
          <ShieldAlert className="w-9 h-9 text-red-600 dark:text-red-400" />
        </div>
      </div>

      <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-50 mb-2 text-center">
        Khóa Tài Khoản Khẩn Cấp
      </h2>
      <p className="text-gray-500 dark:text-slate-400 mb-6 text-center text-sm leading-relaxed">
        Bạn đang thực hiện yêu cầu ngắt kết nối và khóa tài khoản khẩn cấp do
        nghi vấn có người lạ xâm nhập trái phép.
      </p>

      {!token ? (
        <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-3 rounded-lg mb-6 text-sm text-center border border-red-200 dark:border-red-900/50">
          Không tìm thấy mã bảo mật trên đường dẫn. Yêu cầu khóa không thể thực
          hiện!
        </div>
      ) : (
        <div className="bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 p-4 rounded-xl mb-6 text-sm border border-amber-200 dark:border-amber-900/50 flex items-start gap-3">
          <Lock className="w-5 h-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <span>
            Hành động này sẽ{" "}
            <strong>lập tức đá tất cả các thiết bị đang đăng nhập</strong> ra
            ngoài và chuyển tài khoản sang trạng thái <strong>LOCKED</strong>.
          </span>
        </div>
      )}

      <div className="space-y-3">
        <Button
          onClick={handleLock}
          disabled={!token || loading}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-red-600/20"
        >
          {loading ? "Đang khóa tài khoản..." : "Xác nhận Khóa tài khoản ngay"}
        </Button>
        <Button
          variant="ghost"
          onClick={() => router.push("/")}
          className="w-full text-gray-500 dark:text-slate-400"
        >
          Hủy bỏ và quay lại
        </Button>
      </div>
    </div>
  );
}

export default function LockAccountPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#080e15] flex flex-col transition-colors">
      <div className="absolute top-6 right-6">
        <Theme />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#c29b38]/30 bg-[#f0f5fa] p-2 text-[#0f2942] shadow-md dark:border-[#c29b38]/40 dark:bg-[#0f1a26] dark:text-[#c29b38]">
              <Scale strokeWidth={1.5} className="w-7 h-7" />
            </div>
            <span className="font-serif text-3xl font-bold tracking-tight text-[#0F2942] dark:text-gray-100">
              Công Nhân Pháp Lý
            </span>
          </div>

          <Suspense
            fallback={
              <div className="text-center p-8 text-gray-500">
                Đang tải biểu mẫu bảo mật...
              </div>
            }
          >
            <LockAccountContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
