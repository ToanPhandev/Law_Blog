"use client";

import { useState } from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { Scale, ArrowRight, ShieldCheck, PenTool } from "lucide-react";

export default function AdminLandingPage() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white flex">
      {/* Nửa bên trái: Thông tin / Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#1E3A8A] text-white flex-col justify-between p-12 relative overflow-hidden">
        {/* Background Pattern mờ */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Scale className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight">Law Blog</span>
          </div>
        </div>

        <div className="relative z-10 max-w-lg mt-20">
          <h1 className="text-5xl font-extrabold tracking-tight leading-tight mb-6">
            Nền tảng quản trị <br />
            <span className="text-blue-300">Nội dung Pháp lý</span>
          </h1>
          <p className="text-lg text-blue-100 leading-relaxed mb-10">
            Hệ thống chuyên biệt dành riêng cho Ban quản trị và các Luật sư/Chuyên gia pháp lý cộng tác viết bài.
          </p>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-blue-50">
              <ShieldCheck className="w-5 h-5 text-blue-300" />
              <span>Bảo mật dữ liệu tuyệt đối</span>
            </div>
            <div className="flex items-center gap-3 text-blue-50">
              <PenTool className="w-5 h-5 text-blue-300" />
              <span>Trình soạn thảo chuyên sâu cho ngành luật</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-blue-200">
          &copy; {new Date().getFullYear()} Law Blog Workspace. All rights reserved.
        </div>
      </div>

      {/* Nửa bên phải: Đăng nhập */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:flex-none lg:w-1/2 lg:px-20 xl:px-32 bg-gray-50">
        <div className="mx-auto w-full max-w-sm lg:w-[400px]">
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 bg-[#1E3A8A] rounded-xl flex items-center justify-center shadow-lg">
              <Scale className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-bold tracking-tight text-[#1E3A8A]">Law Blog</span>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Chào mừng trở lại</h2>
            <p className="text-gray-500 mb-8">Đăng nhập để truy cập vào bảng điều khiển</p>
            
            <button
              onClick={() => setIsAuthOpen(true)}
              className="w-full flex items-center justify-center gap-2 bg-[#1E3A8A] text-white px-6 py-3.5 rounded-xl font-semibold hover:bg-[#152C69] hover:shadow-lg hover:shadow-blue-900/20 transition-all active:scale-95"
            >
              Truy cập Hệ thống
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="mt-8 text-sm text-gray-400">
              Bảo vệ bởi công nghệ mã hóa tiên tiến.
            </div>
          </div>
        </div>
      </div>

      <AuthModal isOpen={isAuthOpen} setIsOpen={setIsAuthOpen} />
    </div>
  );
}
