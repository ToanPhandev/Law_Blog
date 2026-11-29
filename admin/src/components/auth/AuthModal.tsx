"use client";

import { useState, useId } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import { registerAction, loginAction, requestPasswordResetAction } from "@/app/actions/auth";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Clock, Scale, Eye, EyeOff } from "lucide-react";

export function AuthModal({
  isOpen,
  setIsOpenAction,
}: {
  isOpen: boolean;
  setIsOpenAction: (val: boolean) => void;
}) {
  const [view, setView] = useState<"login" | "register" | "pending_approval" | "forgot_password" | "forgot_password_success">("login");
  const [pendingMessage, setPendingMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const id = useId();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const res = await loginAction(null, formData);

      if (res?.error) {
        if (res.error === "PENDING_APPROVAL") {
          setPendingMessage("Tài khoản của bạn đang được chờ phê duyệt.");
          setView("pending_approval");
        } else if (res.error === "ACCOUNT_LOCKED") {
          toast.error("Tài khoản của bạn đã bị tạm khóa do vi phạm hoặc cảnh báo bảo mật.");
        } else if (res.error === "ACCOUNT_BANNED") {
          toast.error("Tài khoản của bạn đã bị đình chỉ hoạt động vĩnh viễn.");
        } else if (res.error === "INVALID_CREDENTIALS") {
          toast.error("Email hoặc mật khẩu không chính xác.");
        } else if (res.error === "INCOMPLETE_DATA") {
          toast.error("Vui lòng nhập đầy đủ thông tin.");
        } else if (res.error === "ACCESS_DENIED") {
          toast.error("Bạn không có quyền truy cập.");
        } else if (res.error === "MISSING_AUTH_SECRET") {
          toast.error("Máy chủ chưa được cấu hình khóa xác thực (AUTH_SECRET). Vui lòng thiết lập trên Vercel và triển khai lại.");
        } else if (res.error === "SERVER_CONFIG_ERROR") {
          toast.error("Lỗi cấu hình máy chủ xác thực. Vui lòng thử lại sau hoặc liên hệ quản trị viên.");
        } else {
          toast.error(`Đã có lỗi xảy ra. Vui lòng thử lại.`);
        }
      } else if (res?.success) {
        toast.success("Đăng nhập thành công!");
        setIsOpenAction(false);
        window.location.assign("/dashboard");
      }
    } catch (err) {
      toast.error("Đã có lỗi xảy ra. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await registerAction(null, formData);

    if (result?.error) {
      toast.error(result.error);
    } else {
      setPendingMessage("Đã gửi thông tin đến người phê duyệt.");
      setView("pending_approval");
    }
    setLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpenAction(open);
      if (!open) {
        setTimeout(() => {
          setView("login");
          setPendingMessage("");
        }, 200);
      }
    }}>
      <DialogContent className="sm:max-w-[400px]">
        <div className="flex flex-col items-center gap-2">
          {view === "pending_approval" ? (
            <div
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 dark:border-blue-500/30 dark:bg-blue-500/10"
              aria-hidden="true"
            >
              <Clock className="w-5 h-5 text-blue-600 dark:text-blue-500" />
            </div>
          ) : (
            <div
              className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-[#c29b38]/30 bg-[#f0f5fa] p-2 text-[#0f2942] shadow-sm dark:border-[#c29b38]/40 dark:bg-[#0f1a26] dark:text-[#c29b38]"
              aria-hidden="true"
            >
              <Scale strokeWidth={1.5} className="w-6 h-6" />
            </div>
          )}
          
          <DialogHeader>
            <DialogTitle className="sm:text-center font-serif text-xl text-[#0F2942] dark:text-slate-100">
              {view === "login" && "Chào mừng trở lại"}
              {view === "register" && "Tạo tài khoản mới"}
              {view === "pending_approval" && "Chờ phê duyệt"}
              {view === "forgot_password" && "Khôi phục mật khẩu"}
              {view === "forgot_password_success" && "Đã gửi Email"}
            </DialogTitle>
            <DialogDescription className="sm:text-center">
              {view === "login" && "Nhập thông tin xác thực để đăng nhập vào hệ thống."}
              {view === "register" && "Điền thông tin bên dưới để tham gia hệ thống Công Nhân Pháp Lý."}
              {view === "pending_approval" && pendingMessage}
              {view === "forgot_password" && "Nhập địa chỉ email của bạn để nhận liên kết đặt lại mật khẩu."}
              {view === "forgot_password_success" && "Vui lòng kiểm tra hòm thư của bạn."}
            </DialogDescription>
          </DialogHeader>
        </div>

        {view === "login" ? (
          <form className="space-y-5" onSubmit={handleLogin}>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={`${id}-email`}>Địa chỉ Email</Label>
                <Input name="email" id={`${id}-email`} placeholder="email@vidu.com" type="email" autoCapitalize="none" autoCorrect="off" autoComplete="email" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${id}-password`}>Mật khẩu</Label>
                <div className="relative">
                  <Input
                    name="password"
                    id={`${id}-password`}
                    placeholder="Nhập mật khẩu của bạn"
                    type={showLoginPassword ? "text" : "password"}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
            <div className="flex justify-between items-center px-1">
              <button 
                type="button" 
                onClick={() => setView("forgot_password")}
                className="text-sm font-medium text-[#0F2942] hover:text-[#B45309] dark:text-[#F4D48B] dark:hover:text-[#FDE68A] hover:underline transition-colors"
              >
                Quên mật khẩu?
              </button>
              <button 
                type="button" 
                onClick={() => setView("register")}
                className="text-sm underline hover:no-underline text-[#0F2942] dark:text-slate-200 hover:text-[#B45309] dark:hover:text-[#F4D48B] transition-colors"
              >
                Chưa có tài khoản? Đăng ký
              </button>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Đang đăng nhập..." : "Đăng nhập"}
            </Button>
          </form>
        ) : view === "register" ? (
          <form className="space-y-5" onSubmit={handleRegister}>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={`${id}-name`}>Họ và tên</Label>
                <Input name="name" id={`${id}-name`} placeholder="Nguyễn Văn A" type="text" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${id}-email-reg`}>Địa chỉ Email</Label>
                <Input name="email" id={`${id}-email-reg`} placeholder="email@vidu.com" type="email" autoCapitalize="none" autoCorrect="off" autoComplete="email" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${id}-password-reg`}>Mật khẩu</Label>
                <div className="relative">
                  <Input
                    name="password"
                    id={`${id}-password-reg`}
                    placeholder="Tối thiểu 6 ký tự"
                    type={showRegisterPassword ? "text" : "password"}
                    minLength={6}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                  >
                    {showRegisterPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button 
                type="button" 
                onClick={() => setView("login")}
                className="text-sm underline hover:no-underline text-[#0F2942] dark:text-slate-200 hover:text-[#B45309] dark:hover:text-[#F4D48B] transition-colors"
              >
                Đã có tài khoản? Đăng nhập
              </button>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Đang xử lý..." : "Tạo tài khoản"}
            </Button>
          </form>
        ) : view === "forgot_password" ? (
          <form className="space-y-5" onSubmit={async (e) => {
            e.preventDefault();
            setLoading(true);
            const email = new FormData(e.currentTarget).get("email") as string;
            
            const res = await requestPasswordResetAction(email);
            if (res.success) {
              setView("forgot_password_success");
            } else {
              toast.error(res.error);
            }
            setLoading(false);
          }}>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={`${id}-email-reset`}>Địa chỉ Email</Label>
                <Input name="email" id={`${id}-email-reset`} placeholder="Nhập email của bạn" type="email" autoCapitalize="none" autoCorrect="off" autoComplete="email" required />
              </div>
            </div>
            <div className="flex flex-col gap-3 mt-4">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Đang gửi..." : "Gửi link khôi phục"}
              </Button>
              <Button type="button" variant="ghost" className="w-full" onClick={() => setView("login")}>
                Hủy
              </Button>
            </div>
          </form>
        ) : view === "forgot_password_success" ? (
          <div className="flex flex-col gap-4 mt-2 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Một email chứa liên kết khôi phục mật khẩu đã được gửi đi. Vui lòng kiểm tra cả hộp thư rác (spam) nếu không tìm thấy.
            </p>
            <Button type="button" className="w-full mt-2" onClick={() => setView("login")}>
              Quay lại Đăng nhập
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4 mt-2">
             <Button type="button" className="w-full" onClick={() => setView("login")}>
               Quay lại Đăng nhập
             </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
