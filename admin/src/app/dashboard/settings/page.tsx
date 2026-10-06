import { auth } from "@/auth";
import { User, Shield, Mail, Database, KeyRound, Server } from "lucide-react";
import Link from "next/link";
import { getSiteSettings } from "@/app/actions/settings";
import { ContactSettingsForm } from "./ContactSettingsForm";

export default async function SettingsPage() {
  const session = await auth();
  const user = session?.user;
  const role = user?.role;
  const siteSettings = await getSiteSettings();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#0f2942] dark:text-slate-50">Cài đặt Hệ thống</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
          Quản lý tài khoản cá nhân, thông số bảo mật và trạng thái kết nối máy chủ.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-xs border border-gray-200 dark:border-[#1c2a3a] p-6 transition-colors">
            <h2 className="font-serif text-base font-bold text-[#0f2942] dark:text-slate-50 mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-[#0f2942] dark:text-[#f4d48b]" />
              Thông tin Hồ sơ
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-slate-400">Họ và tên</label>
                  <div className="mt-1 px-3 py-2 bg-gray-50/80 dark:bg-[#080e15]/60 border border-gray-200 dark:border-[#1c2a3a] rounded-lg text-sm text-gray-900 dark:text-slate-100 font-medium">
                    {user?.name || "Chưa cập nhật"}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-slate-400">Địa chỉ Email</label>
                  <div className="mt-1 px-3 py-2 bg-gray-50/80 dark:bg-[#080e15]/60 border border-gray-200 dark:border-[#1c2a3a] rounded-lg text-sm text-gray-900 dark:text-slate-100 font-medium">
                    {user?.email || "Chưa cập nhật"}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-slate-400">Quyền hạn (Role)</label>
                  <div className="mt-1 px-3 py-2 bg-gray-50/80 dark:bg-[#080e15]/60 border border-gray-200 dark:border-[#1c2a3a] rounded-lg text-sm text-[#0f2942] dark:text-[#f4d48b] font-bold">
                    {role === "SUPERADMIN" ? "Quản trị viên Hệ thống (SUPERADMIN)" : "Tác giả (AUTHOR)"}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-slate-400">Trạng thái tài khoản</label>
                  <div className="mt-1 px-3 py-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-lg text-sm text-emerald-700 dark:text-emerald-300 font-medium">
                    Hoạt động bình thường (APPROVED)
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Settings Card */}
          <ContactSettingsForm initialSettings={siteSettings} isSuperAdmin={role === "SUPERADMIN"} />

          {/* Security Card */}
          <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-xs border border-gray-200 dark:border-[#1c2a3a] p-6 transition-colors">
            <h2 className="font-serif text-base font-bold text-[#0f2942] dark:text-slate-50 mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#0f2942] dark:text-[#f4d48b]" />
              Bảo mật Tài khoản
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50/80 dark:bg-[#080e15]/60 rounded-lg border border-gray-100 dark:border-[#1c2a3a]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#fdf4df] dark:bg-[#c29b38]/15 border border-[#c29b38]/30 dark:border-[#c29b38]/40 flex items-center justify-center">
                    <KeyRound className="w-5 h-5 text-[#85631e] dark:text-[#f4d48b]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100">Mật khẩu đăng nhập</h3>
                    <p className="text-xs text-gray-500 dark:text-slate-400">Đổi mật khẩu định kỳ để nâng cao tính bảo mật</p>
                  </div>
                </div>
                <Link
                  href="/reset-password"
                  className="px-3 py-1.5 bg-white dark:bg-[#1c2a3a] border border-gray-200 dark:border-[#1c2a3a] rounded-lg text-xs font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-[#25374d] transition-colors"
                >
                  Yêu cầu đổi
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* System Status Info */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-xs border border-gray-200 dark:border-[#1c2a3a] p-6 transition-colors">
            <h2 className="font-serif text-base font-bold text-[#0f2942] dark:text-slate-50 mb-4 flex items-center gap-2">
              <Server className="w-5 h-5 text-[#0f2942] dark:text-[#f4d48b]" />
              Hạ tầng & Dịch vụ
            </h2>
            <div className="space-y-3">
              <div className="p-3 bg-gray-50/80 dark:bg-[#080e15]/60 rounded-lg border border-gray-100 dark:border-[#1c2a3a] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Database className="w-4 h-4 text-gray-500 dark:text-slate-400" />
                  <span className="text-xs font-medium text-gray-700 dark:text-slate-300">Cơ sở dữ liệu (PostgreSQL)</span>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                  Kết nối tốt (OK)
                </span>
              </div>

              <div className="p-3 bg-gray-50/80 dark:bg-[#080e15]/60 rounded-lg border border-gray-100 dark:border-[#1c2a3a] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-gray-500 dark:text-slate-400" />
                  <span className="text-xs font-medium text-gray-700 dark:text-slate-300">Dịch vụ Email (SMTP)</span>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                  Gmail OK
                </span>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-[#1c2a3a] text-xs text-gray-400 dark:text-slate-500 text-center">
              Công Nhân Pháp Lý Workspace v1.0.0
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
