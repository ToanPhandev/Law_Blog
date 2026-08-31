"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, FileText, Settings, LogOut, Scale, Bell } from "lucide-react";
import { signOut } from "next-auth/react";
import { Theme } from "@/components/ui/theme";

const navigation = [
  { name: "Tổng quan", href: "/dashboard", icon: LayoutDashboard },
  { name: "Bài viết", href: "/dashboard/posts", icon: FileText },
  { name: "Người dùng", href: "/dashboard/users", icon: Users },
  { name: "Cài đặt", href: "/dashboard/settings", icon: Settings },
];

export default function ClientLayout({ children, role }: { children: React.ReactNode, role?: string }) {
  const pathname = usePathname();
  
  const filteredNavigation = navigation.filter(item => {
    if (item.name === "Người dùng" && role !== "SUPERADMIN") return false;
    return true;
  });

  return (
    <div className="flex h-screen bg-gray-50/50 dark:bg-slate-950 transition-colors">
      {/* Sidebar */}
      <div className="w-64 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 flex flex-col shadow-sm transition-colors">
        <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-slate-800 gap-3">
          <div className="w-8 h-8 bg-[#1E3A8A] dark:bg-blue-500 rounded-lg flex items-center justify-center">
            <Scale strokeWidth={1.5} className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900 dark:text-slate-50 tracking-tight">Law Blog</span>
        </div>
        
        <div className="px-4 py-4">
          <p className="text-xs font-medium text-gray-400 dark:text-slate-500 mb-2 px-2 uppercase tracking-wider">Quản trị</p>
          <nav className="space-y-1">
            {filteredNavigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive 
                      ? "bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-slate-50" 
                      : "text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800/50 hover:text-gray-900 dark:hover:text-slate-50"
                  }`}
                >
                  <item.icon className={`mr-3 h-5 w-5 ${isActive ? "text-gray-900 dark:text-slate-50" : "text-gray-400 dark:text-slate-500"}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-gray-200 dark:border-slate-800">
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex items-center w-full px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Đăng xuất
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between px-8 shadow-sm z-10 transition-colors">
          <h1 className="text-lg font-semibold text-gray-900 dark:text-slate-50">
            {filteredNavigation.find(n => n.href === pathname)?.name || "Dashboard"}
          </h1>
          <div className="flex items-center gap-4">
            <Theme variant="tabs" size="sm" themes={["light", "dark", "system"]} />
            <button className="text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-slate-900"></span>
            </button>
            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-slate-700 border border-gray-300 dark:border-slate-600"></div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
