"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  FolderTree,
  Settings,
  LogOut,
  Scale,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { Theme } from "@/components/ui/theme";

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
}: {
  children: React.ReactNode;
  role?: string;
}) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const filteredNavigation = navigation.filter((item) => {
    if (item.name === "Người dùng" && role !== "SUPERADMIN") return false;
    return true;
  });

  return (
    <div className="flex h-screen bg-[#f8fafc] dark:bg-[#080e15] transition-colors overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`bg-white dark:bg-[#0f1a26] border-r border-gray-200 dark:border-[#1c2a3a] flex flex-col shadow-sm transition-[width,background-color,border-color] duration-300 ease-in-out shrink-0 z-20 ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        <div
          className={`h-16 flex items-center border-b border-gray-200 dark:border-[#1c2a3a] transition-all duration-300 ${
            isCollapsed ? "justify-center px-2" : "px-6 gap-3"
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#c29b38]/30 bg-[#f0f5fa] p-1.5 text-[#0f2942] shadow-sm dark:border-[#c29b38]/40 dark:bg-[#0f1a26] dark:text-[#c29b38]">
            <Scale strokeWidth={1.75} className="w-5 h-5 shrink-0" />
          </div>
          {!isCollapsed && (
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

        <div className="px-3 py-4 flex-1 overflow-y-auto">
          {!isCollapsed && (
            <p className="text-xs font-medium text-gray-400 dark:text-slate-500 mb-2 px-3 uppercase tracking-wider">
              Quản trị
            </p>
          )}
          <nav className="space-y-1">
            {filteredNavigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  prefetch={true}
                  title={isCollapsed ? item.name : undefined}
                  className={`flex items-center rounded-lg text-sm font-medium transition-colors ${
                    isCollapsed ? "justify-center p-2.5" : "px-3 py-2"
                  } ${
                    isActive
                      ? "bg-[#0F2942] text-white dark:bg-[#1c2a3a] dark:text-[#F4D48B] dark:border dark:border-[#C29B38]/40 shadow-sm"
                      : "text-gray-600 dark:text-slate-300 hover:bg-[#F0F5FA] dark:hover:bg-[#1c2a3a]/60 hover:text-[#0F2942] dark:hover:text-[#F4D48B]"
                  }`}
                >
                  <item.icon
                    className={`h-5 w-5 shrink-0 ${isCollapsed ? "" : "mr-3"} ${isActive ? "text-white dark:text-[#F4D48B]" : "text-gray-400 dark:text-slate-400"}`}
                  />
                  {!isCollapsed && (
                    <span className="truncate">{item.name}</span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-3 border-t border-gray-200 dark:border-[#1c2a3a]">
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            title={isCollapsed ? "Đăng xuất" : undefined}
            className={`flex items-center w-full text-sm font-medium text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer ${
              isCollapsed ? "justify-center p-2.5" : "px-3 py-2"
            }`}
          >
            <LogOut
              className={`h-5 w-5 shrink-0 ${isCollapsed ? "" : "mr-3"}`}
            />
            {!isCollapsed && <span>Đăng xuất</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white dark:bg-[#0f1a26] border-b border-gray-200 dark:border-[#1c2a3a] flex items-center justify-between px-6 lg:px-8 shadow-sm z-10 transition-colors">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-2 rounded-lg text-gray-500 hover:text-[#0F2942] hover:bg-[#F0F5FA] dark:text-slate-400 dark:hover:text-[#F4D48B] dark:hover:bg-[#1c2a3a] transition-colors cursor-pointer"
              title={isCollapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
              aria-label="Đóng mở thanh bên"
            >
              {isCollapsed ? (
                <PanelLeftOpen className="w-5 h-5 shrink-0 text-[#0f2942] dark:text-[#F4D48B]" />
              ) : (
                <PanelLeftClose className="w-5 h-5 shrink-0" />
              )}
            </button>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-slate-50">
              {filteredNavigation.find((n) => n.href === pathname)?.name ||
                "Dashboard"}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <Theme />
            <button className="text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 transition-colors relative cursor-pointer">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-slate-900"></span>
            </button>
            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-slate-700 border border-gray-300 dark:border-slate-600"></div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
