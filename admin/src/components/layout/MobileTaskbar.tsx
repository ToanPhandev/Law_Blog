"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Plus,
  FolderTree,
  Menu,
} from "lucide-react";

interface MobileTaskbarProps {
  onOpenMobileMenu: () => void;
  isMobileMenuOpen: boolean;
  role?: string;
}

export function MobileTaskbar({
  onOpenMobileMenu,
  isMobileMenuOpen,
}: MobileTaskbarProps) {
  const pathname = usePathname();

  const isOverviewActive = pathname === "/dashboard";
  const isPostsActive =
    pathname.startsWith("/dashboard/posts") && pathname !== "/dashboard/posts/new";
  const isNewPostActive = pathname === "/dashboard/posts/new";
  const isCategoriesActive = pathname.startsWith("/dashboard/categories");

  return (
    <nav
      aria-label="Thanh điều hướng di động"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 dark:bg-[#0f1a26]/95 backdrop-blur-md border-t border-gray-200 dark:border-[#1c2a3a] shadow-lg shadow-black/10 transition-colors"
      style={{
        paddingBottom: "max(env(safe-area-inset-bottom, 0px), 6px)",
      }}
    >
      <div className="grid grid-cols-5 items-center h-14 max-w-md mx-auto px-1">
        {/* 1. Tổng quan */}
        <Link
          href="/dashboard"
          prefetch={true}
          className={`flex flex-col items-center justify-center py-1 transition-colors ${
            isOverviewActive
              ? "text-[#0f2942] dark:text-[#f4d48b] font-bold"
              : "text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-100 font-medium"
          }`}
        >
          <div
            className={`p-1 rounded-xl transition-all ${
              isOverviewActive
                ? "bg-[#f0f5fa] dark:bg-[#c29b38]/15 border border-[#0f2942]/15 dark:border-[#c29b38]/30"
                : ""
            }`}
          >
            <LayoutDashboard className="w-5 h-5 shrink-0" />
          </div>
          <span className="text-[10px] mt-0.5 leading-none">Tổng quan</span>
        </Link>

        {/* 2. Bài viết */}
        <Link
          href="/dashboard/posts"
          prefetch={true}
          className={`flex flex-col items-center justify-center py-1 transition-colors ${
            isPostsActive
              ? "text-[#0f2942] dark:text-[#f4d48b] font-bold"
              : "text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-100 font-medium"
          }`}
        >
          <div
            className={`p-1 rounded-xl transition-all ${
              isPostsActive
                ? "bg-[#f0f5fa] dark:bg-[#c29b38]/15 border border-[#0f2942]/15 dark:border-[#c29b38]/30"
                : ""
            }`}
          >
            <FileText className="w-5 h-5 shrink-0" />
          </div>
          <span className="text-[10px] mt-0.5 leading-none">Bài viết</span>
        </Link>

        {/* 3. Nút Tạo mới ở giữa (Floating Action Button) */}
        <div className="flex flex-col items-center justify-center">
          <Link
            href="/dashboard/posts/new"
            prefetch={true}
            title="Soạn bài viết mới"
            className={`-mt-4 flex items-center justify-center w-11 h-11 rounded-full shadow-md transition-all active:scale-95 ${
              isNewPostActive
                ? "bg-[#163a5c] dark:bg-[#e5c058] ring-4 ring-[#0f2942]/15 dark:ring-[#c29b38]/25"
                : "bg-[#0f2942] hover:bg-[#163a5c] dark:bg-[#c29b38] dark:hover:bg-[#d6ad44]"
            } text-white dark:text-[#080e15]`}
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </Link>
          <span
            className={`text-[10px] mt-1 leading-none font-semibold ${
              isNewPostActive
                ? "text-[#0f2942] dark:text-[#f4d48b]"
                : "text-gray-600 dark:text-slate-400"
            }`}
          >
            Soạn bài
          </span>
        </div>

        {/* 4. Chuyên mục */}
        <Link
          href="/dashboard/categories"
          prefetch={true}
          className={`flex flex-col items-center justify-center py-1 transition-colors ${
            isCategoriesActive
              ? "text-[#0f2942] dark:text-[#f4d48b] font-bold"
              : "text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-100 font-medium"
          }`}
        >
          <div
            className={`p-1 rounded-xl transition-all ${
              isCategoriesActive
                ? "bg-[#f0f5fa] dark:bg-[#c29b38]/15 border border-[#0f2942]/15 dark:border-[#c29b38]/30"
                : ""
            }`}
          >
            <FolderTree className="w-5 h-5 shrink-0" />
          </div>
          <span className="text-[10px] mt-0.5 leading-none">Chuyên mục</span>
        </Link>

        {/* 5. Menu mở rộng */}
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Mở danh mục mở rộng"
          className={`flex flex-col items-center justify-center py-1 transition-colors cursor-pointer ${
            isMobileMenuOpen
              ? "text-[#0f2942] dark:text-[#f4d48b] font-bold"
              : "text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-100 font-medium"
          }`}
        >
          <div
            className={`p-1 rounded-xl transition-all ${
              isMobileMenuOpen
                ? "bg-[#f0f5fa] dark:bg-[#c29b38]/15 border border-[#0f2942]/15 dark:border-[#c29b38]/30"
                : ""
            }`}
          >
            <Menu className="w-5 h-5 shrink-0" />
          </div>
          <span className="text-[10px] mt-0.5 leading-none">Thêm</span>
        </button>
      </div>
    </nav>
  );
}
