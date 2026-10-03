"use client";

import { useState } from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { Scale, Lock, ShieldCheck, ArrowRight } from "lucide-react";
import { Theme } from "@/components/ui/theme";

export default function AdminLandingPage() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-white dark:bg-slate-950 transition-colors">
      {/* Left Panel - Branding (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 bg-[#1E3A8A] dark:bg-slate-900 text-white flex-col justify-between p-12 relative overflow-hidden transition-colors">
        {/* Decorative background pattern */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "32px 32px" }}></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 dark:bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Scale strokeWidth={1.5} className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight">Công Nhân Pháp Lý</span>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold leading-tight mb-6">
            Nền tảng quản trị <br/>
            <span className="text-blue-300 dark:text-blue-400">Nội dung Pháp lý</span>
          </h1>
          <p className="text-blue-100 text-lg mb-8 leading-relaxed">
            Hệ thống chuyên biệt dành riêng cho Ban quản trị và các Luật sư/Chuyên gia pháp lý cộng tác viết bài.
          </p>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-blue-100">
              <ShieldCheck className="w-5 h-5 text-blue-300 dark:text-blue-400" />
              <span>Bảo mật dữ liệu tuyệt đối</span>
            </div>
            <div className="flex items-center gap-3 text-blue-100">
              <Lock className="w-5 h-5 text-blue-300 dark:text-blue-400" />
              <span>Trình soạn thảo chuyên sâu cho ngành luật</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-blue-200">
          &copy; 2026 Công Nhân Pháp Lý Workspace. All rights reserved.
        </div>
      </div>

      {/* Right Panel - Auth */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 lg:p-12">
        <div className="absolute top-6 right-6 lg:top-8 lg:right-8">
          <Theme variant="tabs" size="sm" themes={["light", "dark", "system"]} />
        </div>

        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 bg-[#1E3A8A] dark:bg-blue-500 rounded-xl flex items-center justify-center shadow-lg">
              <Scale strokeWidth={1.5} className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-bold tracking-tight text-[#1E3A8A] dark:text-slate-50">Công Nhân Pháp Lý</span>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl shadow-gray-200/50 dark:shadow-black/20 border border-gray-100 dark:border-slate-800 text-center transition-colors">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-50 mb-2">Chào mừng trở lại</h2>
            <p className="text-gray-500 dark:text-slate-400 mb-8">Đăng nhập để truy cập vào bảng điều khiển</p>
            
            <button
              onClick={() => setIsAuthOpen(true)}
              className="w-full flex items-center justify-center gap-2 bg-[#1E3A8A] dark:bg-blue-500 text-white px-6 py-3.5 rounded-xl font-semibold hover:bg-[#152C69] dark:hover:bg-blue-600 hover:shadow-lg hover:shadow-blue-900/20 dark:hover:shadow-blue-500/20 transition-all active:scale-95"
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
