"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Scale, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { Theme } from "@/components/ui/theme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { resetPasswordAction } from "@/app/actions/auth";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!token) {
      toast.error("Mã khôi phục không hợp lệ hoặc đã bị thiếu.");
      return;
    }

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password !== confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp.");
      return;
    }

    if (password.length < 6) {
      toast.error("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    setLoading(true);

    const res = await resetPasswordAction(token, password);
    if (res.success) {
      setSuccess(true);
    } else {
      toast.error(res.error || "Đã có lỗi xảy ra. Vui lòng thử lại.");
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="bg-white dark:bg-[#0f1a26] p-8 rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/20 border border-gray-100 dark:border-[#1c2a3a] text-center transition-colors">
        <div className="flex justify-center mb-4">
          <CheckCircle2 className="w-16 h-16 text-emerald-500" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-[#0f2942] dark:text-slate-50 mb-2">
          Thành công!
        </h2>
        <p className="text-gray-500 dark:text-slate-400 mb-8">
          Mật khẩu của bạn đã được cập nhật an toàn. Bạn có thể đăng nhập ngay
          bây giờ.
        </p>
        <Button onClick={() => router.push("/")} className="w-full">
          Quay về trang đăng nhập
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#0f1a26] p-8 rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/20 border border-gray-100 dark:border-[#1c2a3a] transition-colors">
      <h2 className="font-serif text-2xl font-bold text-[#0f2942] dark:text-slate-50 mb-2 text-center">
        Tạo mật khẩu mới
      </h2>
      <p className="text-gray-500 dark:text-slate-400 mb-8 text-center text-sm">
        Vui lòng tạo một mật khẩu mạnh mà bạn chưa từng sử dụng ở các nơi khác.
      </p>

      {!token && (
        <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-3 rounded-lg mb-4 text-sm text-center border border-red-200 dark:border-red-900/50">
          Không tìm thấy mã bảo mật trên đường dẫn. Bạn sẽ không thể đặt lại mật
          khẩu!
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">Mật khẩu mới</Label>
            <div className="relative">
              <Input
                name="password"
                id="password"
                placeholder="Tối thiểu 6 ký tự"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                disabled={!token || loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                disabled={!token || loading}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Xác nhận mật khẩu mới</Label>
            <div className="relative">
              <Input
                name="confirmPassword"
                id="confirmPassword"
                placeholder="Nhập lại mật khẩu mới"
                type={showConfirmPassword ? "text" : "password"}
                required
                minLength={6}
                disabled={!token || loading}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                disabled={!token || loading}
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
        <Button type="submit" className="w-full" disabled={!token || loading}>
          {loading ? "Đang cập nhật..." : "Xác nhận đổi mật khẩu"}
        </Button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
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
              <div className="text-center p-8">Đang tải biểu mẫu...</div>
            }
          >
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
