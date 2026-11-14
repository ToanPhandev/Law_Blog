"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  FolderTree,
  Settings,
  LogOut,
  Scale,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { Theme } from "@/components/ui/theme";
import { MobileTaskbar } from "@/components/layout/MobileTaskbar";

const navigation = [
  { name: "Tổng quan", href: "/dashboard", icon: LayoutDashboard },
  { name: "Bài viết", href: "/dashboard/posts", icon: FileText },
  { name: "Chuyên mục", href: "/dashboard/categories", icon: FolderTree },
  { name: "Người dùng", href: "/dashboard/users", icon: Users },
  { name: "Cài đặt", href: "/dashboard/settings", icon: Settings },
];

export default function ClientLayout({
  children,
  role,
  user,
}: {
  children: React.ReactNode;
  role?: string;
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const lastScrollTop = useRef(0);
  const mainRef = useRef<HTMLElement>(null);
  const navigateTimerRef = useRef<NodeJS.Timeout | null>(null);

  const isEditorPage = pathname.startsWith("/dashboard/posts/new") || pathname.includes("/edit");

  const filteredNavigation = navigation.filter((item) => {
    if (item.name === "Người dùng" && role !== "SUPERADMIN") return false;
    return true;
  });

  const userInitial = user?.name ? user.name.trim().charAt(0).toUpperCase() : "A";

  // Điều hướng thông minh: Tải nhanh (< 180ms) thì chuyển trang tức thì, tải lâu (> 180ms) thì kích hoạt loading của trình duyệt
  const handleSmartNavigate = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (pathname === href) return;

    if (navigateTimerRef.current) {
      clearTimeout(navigateTimerRef.current);
    }

    navigateTimerRef.current = setTimeout(() => {
      window.location.assign(href);
    }, 180);

    router.push(href);
  };

  // Lắng nghe sự kiện cuộn trên phần nội dung chính (main scroll container)
  useEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;

    const handleScroll = () => {
      const currentScrollTop = mainEl.scrollTop;

      // Ở sát đỉnh trang (< 20px) luôn hiển thị
      if (currentScrollTop <= 20) {
        setIsVisible(true);
        lastScrollTop.current = currentScrollTop;
        return;
      }

      const scrollDiff = currentScrollTop - lastScrollTop.current;

      // Lướt xuống (scrollDiff > 8) và đã cuộn qua một đoạn (> 60px) -> ẩn
      if (scrollDiff > 8 && currentScrollTop > 60) {
        setIsVisible(false);
      } else if (scrollDiff < -8) {
        // Lướt lên (scrollDiff < -8) -> hiện
        setIsVisible(true);
      }

      lastScrollTop.current = currentScrollTop;
    };

    mainEl.addEventListener("scroll", handleScroll, { passive: true });
    return () => mainEl.removeEventListener("scroll", handleScroll);
  }, []);

  // Luôn hiển thị lại header & footer và hủy timer khi chuyển trang
  useEffect(() => {
    if (navigateTimerRef.current) {
      clearTimeout(navigateTimerRef.current);
      navigateTimerRef.current = null;
    }
    setIsVisible(true);
  }, [pathname]);

  return (
    <div className="flex h-screen bg-[#f8fafc] dark:bg-[#080e15] transition-colors overflow-hidden relative">
      {/* Lớp phủ Backdrop mờ trên Mobile khi mở Sidebar - hiệu ứng mờ dần fade-in / fade-out mượt mà */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300 ease-in-out ${
          isMobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar (Desktop tĩnh, Mobile trượt dạng Drawer êm dịu từ cạnh trái) */}
      <aside
        className={`bg-white dark:bg-[#0f1a26] border-r border-gray-200 dark:border-[#1c2a3a] flex flex-col shadow-xl transition-transform duration-300 ease-in-out shrink-0 z-50 fixed lg:static inset-y-0 left-0 ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${isCollapsed ? "lg:w-20 w-64" : "w-64"}`}
      >
        <div
          className={`h-16 flex items-center justify-between border-b border-gray-200 dark:border-[#1c2a3a] transition-all duration-300 px-6 ${
            isCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#0f2942]/20 dark:border-[#c29b38]/40 bg-[#f0f5fa] dark:bg-[#0f1a26] text-[#0f2942] dark:text-[#f4d48b] shadow-xs">
              <Scale strokeWidth={1.75} className="w-5 h-5 shrink-0" />
            </div>
            {(!isCollapsed || isMobileOpen) && (
              <div className="flex flex-col justify-center leading-tight">
                <span className="font-serif text-[15px] font-bold tracking-tight text-[#0F2942] dark:text-slate-100">
                  Công Nhân
                </span>
                <span className="font-serif text-[15px] font-bold tracking-tight text-[#0F2942] dark:text-slate-100">
                  Pháp Lý
                </span>
              </div>
            )}
          </div>

          {/* Nút đóng Sidebar trên Mobile */}
          <button
            onClick={() => setIsMobileOpen(false)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-slate-200 active:scale-95 transition-all duration-150 select-none lg:hidden cursor-pointer"
            aria-label="Đóng thanh điều hướng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-3 py-4 flex-1 overflow-y-auto">
          {(!isCollapsed || isMobileOpen) && (
            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 mb-2 px-3 uppercase tracking-wider">
              Quản trị hệ thống
            </p>
          )}
          <nav className="space-y-1">
            {filteredNavigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={(e) => {
                    setIsMobileOpen(false);
                    handleSmartNavigate(e, item.href);
                  }}
                  title={isCollapsed && !isMobileOpen ? item.name : undefined}
                  className={`flex items-center rounded-lg text-sm font-medium transition-all duration-150 active:scale-95 select-none ${
                    isCollapsed && !isMobileOpen ? "justify-center p-2.5" : "px-3 py-2"
                  } ${
                    isActive
                      ? "bg-[#0F2942] text-white dark:bg-[#1c2a3a] dark:text-[#F4D48B] dark:border dark:border-[#C29B38]/40 shadow-xs"
                      : "text-gray-600 dark:text-slate-300 hover:bg-[#F0F5FA] dark:hover:bg-[#1c2a3a]/60 hover:text-[#0F2942] dark:hover:text-[#F4D48B]"
                  }`}
                >
                  <item.icon
                    className={`h-5 w-5 shrink-0 ${isCollapsed && !isMobileOpen ? "" : "mr-3"} ${
                      isActive ? "text-white dark:text-[#F4D48B]" : "text-gray-400 dark:text-slate-400"
                    }`}
                  />
                  {(!isCollapsed || isMobileOpen) && (
                    <span className="truncate">{item.name}</span>
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-3 border-t border-gray-200 dark:border-[#1c2a3a]">
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            title={isCollapsed && !isMobileOpen ? "Đăng xuất" : undefined}
            className={`flex items-center w-full text-sm font-semibold text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 active:scale-95 select-none transition-all duration-150 cursor-pointer ${
              isCollapsed && !isMobileOpen ? "justify-center p-2.5" : "px-3 py-2"
            }`}
          >
            <LogOut
              className={`h-5 w-5 shrink-0 ${isCollapsed && !isMobileOpen ? "" : "mr-3"}`}
            />
            {(!isCollapsed || isMobileOpen) && <span>Đăng xuất</span>}
          </button>
        </div>
      </aside>

      {/* Khu vực nội dung chính */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Header - Dạng Dynamic Island lơ lửng trên Mobile, dính chuẩn trên Desktop */}
        <header
          className={`z-40 transition-all duration-300 ease-in-out flex items-center justify-between ${
            /* Mobile (< lg): Dynamic Island Capsule lơ lửng */
            "fixed top-2.5 inset-x-3 h-14 sm:h-16 px-4 rounded-2xl border border-gray-200/80 dark:border-[#1c2a3a]/80 bg-white/90 dark:bg-[#0f1a26]/90 backdrop-blur-md shadow-md shadow-black/5 dark:shadow-black/30"
          } ${
            /* Mobile scroll hide/show */
            isVisible
              ? "max-lg:translate-y-0 max-lg:opacity-100"
              : "max-lg:-translate-y-24 max-lg:opacity-0 max-lg:pointer-events-none"
          } ${
            /* Desktop (>= lg): Thanh Header Dashboard chuẩn */
            "lg:static lg:top-0 lg:inset-x-auto lg:h-16 lg:w-full lg:rounded-none lg:border-b lg:border-x-0 lg:border-t-0 lg:border-gray-200 lg:dark:border-[#1c2a3a] lg:bg-white lg:dark:bg-[#0f1a26] lg:shadow-xs lg:backdrop-blur-none lg:px-6 xl:px-8 lg:translate-y-0 lg:opacity-100 lg:pointer-events-auto"
          }`}
        >
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Nút Hamburger mở Sidebar trên Mobile */}
            <button
              onClick={() => setIsMobileOpen(true)}
              className="p-2 rounded-lg text-[#0f2942] dark:text-[#f4d48b] hover:bg-[#f0f5fa] dark:hover:bg-[#1c2a3a] active:scale-95 transition-all duration-150 select-none lg:hidden cursor-pointer"
              aria-label="Mở menu điều hướng"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Nút Thu gọn / Mở rộng Sidebar trên Desktop */}
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-2 rounded-lg text-gray-500 hover:text-[#0F2942] hover:bg-[#F0F5FA] dark:text-slate-400 dark:hover:text-[#F4D48B] dark:hover:bg-[#1c2a3a] active:scale-95 transition-all duration-150 select-none cursor-pointer hidden lg:inline-flex"
              title={isCollapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
              aria-label="Đóng mở thanh bên"
            >
              {isCollapsed ? (
                <PanelLeftOpen className="w-5 h-5 shrink-0 text-[#0f2942] dark:text-[#F4D48B]" />
              ) : (
                <PanelLeftClose className="w-5 h-5 shrink-0" />
              )}
            </button>

            <h1 className="text-base sm:text-lg font-bold text-gray-900 dark:text-slate-50 truncate max-w-[150px] sm:max-w-none">
              {filteredNavigation.find((n) => n.href === pathname)?.name || "Dashboard"}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Theme />

            {/* Avatar & Thông tin User đăng nhập */}
            <div className="flex items-center gap-2 sm:gap-2.5 pl-2 border-l border-gray-200 dark:border-[#1c2a3a]">
              <div
                className="w-8 h-8 rounded-full bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15] font-bold text-xs flex items-center justify-center shadow-xs select-none shrink-0 transition-transform active:scale-95"
                title={user?.name || user?.email || "Người dùng"}
              >
                {userInitial}
              </div>
              <div className="hidden md:flex flex-col text-left leading-tight">
                <span className="text-xs font-bold text-[#0f2942] dark:text-slate-100 max-w-[130px] truncate">
                  {user?.name || "Thành viên"}
                </span>
                <span className="text-[10px] text-gray-400 dark:text-[#f4d48b] font-medium">
                  {role === "SUPERADMIN" ? "Quản trị viên" : "Tác giả"}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area - Bổ sung padding-top trên mobile để không bị Header lơ lửng đè lên */}
        <main
          ref={mainRef}
          className="flex-1 overflow-y-auto pt-20 sm:pt-24 lg:pt-8 p-3.5 sm:p-6 lg:p-8 pb-28 lg:pb-8"
        >
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>

        {/* Thanh Taskbar di động dạng Dynamic Island Dock lơ lửng (tự ẩn khi đang ở trang soạn thảo bài viết) */}
        {!isEditorPage && (
          <MobileTaskbar
            onOpenMobileMenu={() => setIsMobileOpen(true)}
            isMobileMenuOpen={isMobileOpen}
            role={role}
            isVisible={isVisible}
          />
        )}
      </div>
    </div>
  );
}
