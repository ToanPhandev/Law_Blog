"use client";

import { useState } from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { Scale, Lock, ShieldCheck, ArrowRight } from "lucide-react";
import { Theme } from "@/components/ui/theme";

export default function AdminLandingPage() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#f8fafc] dark:bg-[#080e15] transition-colors">
      {/* Left Panel - Branding (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 bg-[#0F2942] dark:bg-[#080e15] text-white flex-col justify-between p-12 relative overflow-hidden transition-colors border-r border-transparent dark:border-[#1c2a3a]">
        {/* Decorative background pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        ></div>

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#c29b38]/30 bg-[#f0f5fa] p-2 text-[#0f2942] shadow-sm dark:border-[#c29b38]/40 dark:bg-[#0f1a26] dark:text-[#c29b38]">
              <Scale strokeWidth={1.5} className="w-7 h-7" />
            </div>
            <span className="font-serif text-2xl font-bold tracking-tight text-white dark:text-gray-100">
              Công Nhân Pháp Lý
            </span>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="font-serif text-4xl font-bold leading-tight mb-6">
            Nền tảng quản trị <br />
            <span className="text-[#F4D48B]">Nội dung Pháp lý</span>
          </h1>
          <p className="text-slate-200 dark:text-slate-300 text-lg mb-8 leading-relaxed">
            Hệ thống chuyên biệt dành riêng cho Ban quản trị và các Luật
            sư/Chuyên gia pháp lý cộng tác viết bài.
          </p>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-slate-200 dark:text-slate-300">
              <ShieldCheck className="w-5 h-5 text-[#C29B38]" />
              <span>Bảo mật dữ liệu tuyệt đối</span>
            </div>
            <div className="flex items-center gap-3 text-slate-200 dark:text-slate-300">
              <Lock className="w-5 h-5 text-[#C29B38]" />
              <span>Trình soạn thảo chuyên sâu cho ngành luật</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-slate-300/80">
          &copy; 2026 Công Nhân Pháp Lý Workspace. All rights reserved.
        </div>
      </div>

      {/* Right Panel - Auth */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 lg:p-12">
        <div className="absolute top-6 right-6 lg:top-8 lg:right-8">
          <Theme />
        </div>

        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#c29b38]/30 bg-[#f0f5fa] p-2 text-[#0f2942] shadow-md dark:border-[#c29b38]/40 dark:bg-[#0f1a26] dark:text-[#c29b38]">
              <Scale strokeWidth={1.5} className="w-7 h-7" />
            </div>
            <span className="font-serif text-3xl font-bold tracking-tight text-[#0F2942] dark:text-gray-100">
              Công Nhân Pháp Lý
            </span>
          </div>

          <div className="bg-white dark:bg-[#0F1A26] p-8 rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/20 border border-gray-200 dark:border-[#1C2A3A] text-center transition-colors">
            <h2 className="font-serif text-2xl font-bold text-[#0F2942] dark:text-slate-100 mb-2">
              Chào mừng trở lại
            </h2>
            <p className="text-gray-500 dark:text-slate-400 mb-8">
              Đăng nhập để truy cập vào bảng điều khiển
            </p>

            <button
              onClick={() => setIsAuthOpen(true)}
              className="w-full flex items-center justify-center gap-2 bg-[#0F2942] hover:bg-[#163A5C] text-white dark:bg-[#C29B38] dark:hover:bg-[#E5C058] dark:text-[#080E15] px-6 py-3.5 rounded-xl font-semibold shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer"
            >
              Truy cập Hệ thống
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="mt-8 text-sm text-gray-400 dark:text-slate-500">
              Bảo vệ bởi công nghệ mã hóa tiên tiến.
            </div>
          </div>
        </div>
      </div>

      <AuthModal isOpen={isAuthOpen} setIsOpenAction={setIsAuthOpen} />
    </div>
  );
}
