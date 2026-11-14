"use client";

import React, { useRef, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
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
  isVisible?: boolean;
}

export function MobileTaskbar({
  onOpenMobileMenu,
  isMobileMenuOpen,
  isVisible = true,
}: MobileTaskbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const navigateTimerRef = useRef<NodeJS.Timeout | null>(null);

  const isOverviewActive = pathname === "/dashboard";
  const isPostsActive =
    pathname.startsWith("/dashboard/posts") && pathname !== "/dashboard/posts/new";
  const isNewPostActive = pathname === "/dashboard/posts/new";
  const isCategoriesActive = pathname.startsWith("/dashboard/categories");

  // Điều hướng thông minh: Trang nạp nhanh chuyển tức thì (0ms), trang nạp lâu (> 180ms) kích hoạt loading trình duyệt
  const handleSmartNavigate = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (pathname === href) return;

    if (navigateTimerRef.current) {
      clearTimeout(navigateTimerRef.current);
    }

    // Ngưỡng 180ms: Nếu sau 180ms trang chưa hoàn thành chuyển, kích hoạt tải trang gốc để tab trình duyệt xoay loading
    navigateTimerRef.current = setTimeout(() => {
      window.location.assign(href);
    }, 180);

    // Điều hướng nhanh với Next.js router
    router.push(href);
  };

  useEffect(() => {
    // Hủy hẹn giờ khi chuyển trang thành công
    if (navigateTimerRef.current) {
      clearTimeout(navigateTimerRef.current);
      navigateTimerRef.current = null;
    }
  }, [pathname]);

  return (
    <nav
      aria-label="Thanh điều hướng di động"
      className={`fixed bottom-3 inset-x-3 max-w-md mx-auto z-40 lg:hidden rounded-2xl border border-gray-200/80 dark:border-[#1c2a3a]/80 bg-white/90 dark:bg-[#0f1a26]/90 backdrop-blur-md shadow-xl shadow-black/10 dark:shadow-black/40 transition-all duration-300 ease-in-out ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "translate-y-24 opacity-0 pointer-events-none"
      }`}
      style={{
        paddingBottom: "max(env(safe-area-inset-bottom, 0px), 4px)",
      }}
    >
      <div className="grid grid-cols-5 items-center h-14 px-1">
        {/* 1. Tổng quan */}
        <a
          href="/dashboard"
          onClick={(e) => handleSmartNavigate(e, "/dashboard")}
          className="flex flex-col items-center justify-center py-1 select-none cursor-pointer group"
        >
          <div
            className={`p-1.5 rounded-xl border transition-all duration-150 active:scale-90 ${
              isOverviewActive
                ? "bg-[#f0f5fa] dark:bg-[#c29b38]/15 border-[#0f2942]/15 dark:border-[#c29b38]/30 text-[#0f2942] dark:text-[#f4d48b]"
                : "border-transparent text-gray-500 group-hover:text-gray-900 dark:text-slate-400 dark:group-hover:text-slate-100"
            }`}
          >
            <LayoutDashboard className="w-5 h-5 shrink-0" />
          </div>
          <span
            className={`text-[10px] mt-1 font-semibold leading-none select-none tracking-tight text-center w-full truncate transition-colors duration-150 ${
              isOverviewActive
                ? "text-[#0f2942] dark:text-[#f4d48b]"
                : "text-gray-500 dark:text-slate-400"
            }`}
          >
            Tổng quan
          </span>
        </a>

        {/* 2. Bài viết */}
        <a
          href="/dashboard/posts"
          onClick={(e) => handleSmartNavigate(e, "/dashboard/posts")}
          className="flex flex-col items-center justify-center py-1 select-none cursor-pointer group"
        >
          <div
            className={`p-1.5 rounded-xl border transition-all duration-150 active:scale-90 ${
              isPostsActive
                ? "bg-[#f0f5fa] dark:bg-[#c29b38]/15 border-[#0f2942]/15 dark:border-[#c29b38]/30 text-[#0f2942] dark:text-[#f4d48b]"
                : "border-transparent text-gray-500 group-hover:text-gray-900 dark:text-slate-400 dark:group-hover:text-slate-100"
            }`}
          >
            <FileText className="w-5 h-5 shrink-0" />
          </div>
          <span
            className={`text-[10px] mt-1 font-semibold leading-none select-none tracking-tight text-center w-full truncate transition-colors duration-150 ${
              isPostsActive
                ? "text-[#0f2942] dark:text-[#f4d48b]"
                : "text-gray-500 dark:text-slate-400"
            }`}
          >
            Bài viết
          </span>
        </a>

        {/* 3. Nút Tạo mới ở giữa (Floating Action Button) */}
        <div className="flex flex-col items-center justify-center">
          <a
            href="/dashboard/posts/new"
            onClick={(e) => handleSmartNavigate(e, "/dashboard/posts/new")}
            title="Soạn bài viết mới"
            className={`-mt-5 flex items-center justify-center w-11 h-11 rounded-full shadow-md transition-all duration-150 active:scale-90 select-none ${
              isNewPostActive
                ? "bg-[#163a5c] dark:bg-[#e5c058] ring-4 ring-[#0f2942]/15 dark:ring-[#c29b38]/25"
                : "bg-[#0f2942] hover:bg-[#163a5c] dark:bg-[#c29b38] dark:hover:bg-[#d6ad44]"
            } text-white dark:text-[#080e15]`}
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </a>
          <span
            className={`text-[10px] mt-1 font-semibold leading-none select-none tracking-tight text-center w-full truncate transition-colors duration-150 ${
              isNewPostActive
                ? "text-[#0f2942] dark:text-[#f4d48b]"
                : "text-gray-500 dark:text-slate-400"
            }`}
          >
            Soạn bài
          </span>
        </div>

        {/* 4. Chuyên mục */}
        <a
          href="/dashboard/categories"
          onClick={(e) => handleSmartNavigate(e, "/dashboard/categories")}
          className="flex flex-col items-center justify-center py-1 select-none cursor-pointer group"
        >
          <div
            className={`p-1.5 rounded-xl border transition-all duration-150 active:scale-90 ${
              isCategoriesActive
                ? "bg-[#f0f5fa] dark:bg-[#c29b38]/15 border-[#0f2942]/15 dark:border-[#c29b38]/30 text-[#0f2942] dark:text-[#f4d48b]"
                : "border-transparent text-gray-500 group-hover:text-gray-900 dark:text-slate-400 dark:group-hover:text-slate-100"
            }`}
          >
            <FolderTree className="w-5 h-5 shrink-0" />
          </div>
          <span
            className={`text-[10px] mt-1 font-semibold leading-none select-none tracking-tight text-center w-full truncate transition-colors duration-150 ${
              isCategoriesActive
                ? "text-[#0f2942] dark:text-[#f4d48b]"
                : "text-gray-500 dark:text-slate-400"
            }`}
          >
            Chuyên mục
          </span>
        </a>

        {/* 5. Menu mở rộng */}
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Mở danh mục mở rộng"
          className="flex flex-col items-center justify-center py-1 select-none cursor-pointer group"
        >
          <div
            className={`p-1.5 rounded-xl border transition-all duration-150 active:scale-90 ${
              isMobileMenuOpen
                ? "bg-[#f0f5fa] dark:bg-[#c29b38]/15 border-[#0f2942]/15 dark:border-[#c29b38]/30 text-[#0f2942] dark:text-[#f4d48b]"
                : "border-transparent text-gray-500 group-hover:text-gray-900 dark:text-slate-400 dark:group-hover:text-slate-100"
            }`}
          >
            <Menu className="w-5 h-5 shrink-0" />
          </div>
          <span
            className={`text-[10px] mt-1 font-semibold leading-none select-none tracking-tight text-center w-full truncate transition-colors duration-150 ${
              isMobileMenuOpen
                ? "text-[#0f2942] dark:text-[#f4d48b]"
                : "text-gray-500 dark:text-slate-400"
            }`}
          >
            Thêm
          </span>
        </button>
      </div>
    </nav>
  );
}
