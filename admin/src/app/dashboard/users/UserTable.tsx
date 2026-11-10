"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { updateUserStatus, updateUserRole } from "@/app/actions/user";
import { Check, X, ShieldAlert, User as UserIcon, ChevronDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Role, Status } from "@prisma/client";

type User = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
  status: Status;
  createdAt: Date;
};

const ROOT_SUPERADMIN_EMAIL = "toan.pbt.laptrinh@gmail.com";

export function UserTable({
  users,
  currentRole,
  currentUserId,
}: {
  users: User[];
  currentRole: string;
  currentUserId: string;
}) {
  const router = useRouter();
  const [userList, setUserList] = useState<User[]>(users);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const isSuperAdmin = currentRole === "SUPERADMIN";

  useEffect(() => {
    setUserList(users);
  }, [users]);

  const handleStatusChange = async (userId: string, newStatus: Status) => {
    const targetUser = userList.find((u) => u.id === userId);
    const oldStatus = targetUser?.status;

    // Optimistic Update: Hiển thị ngay lập tức (0ms)
    setUserList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: newStatus } : u))
    );
    setLoadingId(userId);

    const res = await updateUserStatus(userId, newStatus);
    if (res?.error) {
      if (oldStatus) {
        setUserList((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, status: oldStatus } : u))
        );
      }
      toast.error(res.error);
    } else {
      toast.success("Đã cập nhật trạng thái thành công!");
      router.refresh();
    }
    setLoadingId(null);
  };

  const handleRoleChange = async (userId: string, newRole: Role) => {
    if (!confirm("Bạn có chắc chắn muốn thay đổi quyền của người này?")) return;

    const targetUser = userList.find((u) => u.id === userId);
    const oldRole = targetUser?.role;

    // Optimistic Update: Hiển thị vai trò mới ngay lập tức (0ms)
    setUserList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
    setLoadingId(userId);

    const res = await updateUserRole(userId, newRole);
    if (res?.error) {
      if (oldRole) {
        setUserList((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: oldRole } : u))
        );
      }
      toast.error(res.error);
    } else {
      toast.success("Cập nhật phân quyền thành công!");
      router.refresh();
    }
    setLoadingId(null);
  };

  return (
    <div>
      {/* 1. GIAO DIỆN THẺ THÀNH VIÊN DI ĐỘNG (MOBILE USER CARDS - < md) */}
      <div className="block md:hidden divide-y divide-gray-100 dark:divide-[#1c2a3a]">
        {userList.map((user) => {
          const isMe = user.id === currentUserId;
          const isRootSuperAdmin = user.email.toLowerCase() === ROOT_SUPERADMIN_EMAIL.toLowerCase();

          return (
            <div key={user.id} className="p-4 space-y-3 bg-white dark:bg-[#0f1a26] hover:bg-gray-50/50 dark:hover:bg-[#1c2a3a]/40 transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-[#f0f5fa] dark:bg-[#1c2a3a] border border-[#0f2942]/15 dark:border-[#c29b38]/30 flex items-center justify-center shrink-0">
                  {user.role === "SUPERADMIN" ? (
                    <ShieldAlert className="w-5 h-5 text-[#0f2942] dark:text-[#f4d48b]" />
                  ) : (
                    <UserIcon className="w-5 h-5 text-gray-500 dark:text-slate-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-900 dark:text-slate-50 flex items-center gap-1.5 flex-wrap">
                    <span className="truncate">{user.name || "Chưa cập nhật"}</span>
                    {isMe && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#0f2942] dark:bg-[#c29b38] text-white dark:text-[#080e15] tracking-widest uppercase">
                        Bạn
                      </span>
                    )}
                  </div>
                  <div className="text-gray-500 dark:text-slate-400 text-xs truncate mt-0.5">{user.email}</div>
                  <div className="text-gray-400 dark:text-slate-500 text-[11px] mt-1">
                    Đăng ký: {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                  </div>
                </div>
              </div>

              {/* Vai trò & Trạng thái */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-[#1c2a3a]">
                {/* Chọn vai trò */}
                <div>
                  {isSuperAdmin && !isMe && !isRootSuperAdmin ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          disabled={loadingId === user.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-gray-200 dark:border-[#1c2a3a] bg-white dark:bg-[#0f1a26] text-gray-800 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-[#152333] transition-all shadow-2xs cursor-pointer"
                        >
                          {loadingId === user.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#c29b38]" />
                          ) : user.role === "SUPERADMIN" ? (
                            <ShieldAlert className="w-3.5 h-3.5 text-[#0f2942] dark:text-[#f4d48b]" />
                          ) : (
                            <UserIcon className="w-3.5 h-3.5 text-gray-500 dark:text-slate-400" />
                          )}
                          <span>{user.role === "SUPERADMIN" ? "Quản trị viên" : "Tác giả"}</span>
                          <ChevronDown className="w-3 h-3 text-gray-400 ml-0.5" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-44 bg-white dark:bg-[#0f1a26] border border-gray-200 dark:border-[#1c2a3a] p-1.5 rounded-xl shadow-lg">
                        <DropdownMenuItem
                          onClick={() => {
                            if (user.role !== "AUTHOR") handleRoleChange(user.id, "AUTHOR");
                          }}
                          className={`flex items-center justify-between px-3 py-2 text-xs rounded-lg cursor-pointer ${
                            user.role === "AUTHOR"
                              ? "bg-[#0f2942]/10 dark:bg-[#f4d48b]/10 text-[#0f2942] dark:text-[#f4d48b] font-semibold"
                              : "text-gray-700 dark:text-slate-300"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <UserIcon className="w-4 h-4 text-gray-500 dark:text-slate-400" />
                            <span>Tác giả</span>
                          </div>
                          {user.role === "AUTHOR" && <Check className="w-3.5 h-3.5 text-[#0f2942] dark:text-[#f4d48b]" />}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            if (user.role !== "SUPERADMIN") handleRoleChange(user.id, "SUPERADMIN");
                          }}
                          className={`flex items-center justify-between px-3 py-2 text-xs rounded-lg cursor-pointer ${
                            user.role === "SUPERADMIN"
                              ? "bg-[#0f2942]/10 dark:bg-[#f4d48b]/10 text-[#0f2942] dark:text-[#f4d48b] font-semibold"
                              : "text-gray-700 dark:text-slate-300"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <ShieldAlert className="w-4 h-4 text-[#0f2942] dark:text-[#f4d48b]" />
                            <span>Quản trị viên</span>
                          </div>
                          {user.role === "SUPERADMIN" && <Check className="w-3.5 h-3.5 text-[#0f2942] dark:text-[#f4d48b]" />}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-800 dark:text-slate-200 bg-[#f0f5fa] dark:bg-[#1c2a3a] px-2.5 py-1 rounded-lg border border-gray-200/80 dark:border-[#1c2a3a]">
                      {isRootSuperAdmin ? "Quản trị viên tối cao" : user.role === "SUPERADMIN" ? "Quản trị viên" : "Tác giả"}
                    </span>
                  )}
                </div>

                {/* Badge trạng thái */}
                <div>
                  {user.status === "APPROVED" && (
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-2.5 py-1 rounded-md">
                      <Check className="w-3 h-3" /> Đã duyệt
                    </div>
                  )}
                  {user.status === "PENDING" && (
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-2.5 py-1 rounded-md">
                      Chờ duyệt
                    </div>
                  )}
                  {user.status === "LOCKED" && (
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 px-2.5 py-1 rounded-md">
                      Đã khóa
                    </div>
                  )}
                  {user.status === "BANNED" && (
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-rose-800 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 px-2.5 py-1 rounded-md">
                      Bị cấm
                    </div>
                  )}
                </div>
              </div>

              {/* Nút hành động cho SuperAdmin trên Mobile */}
              {isSuperAdmin && !isRootSuperAdmin && !isMe && (
                <div className="pt-2">
                  {user.status === "PENDING" ? (
                    <Button
                      size="sm"
                      disabled={loadingId === user.id}
                      onClick={() => handleStatusChange(user.id, "APPROVED")}
                      className="w-full bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] font-semibold text-xs cursor-pointer shadow-xs"
                    >
                      {loadingId === user.id ? "Đang xử lý..." : "Phê duyệt tài khoản"}
                    </Button>
                  ) : user.status === "LOCKED" || user.status === "BANNED" ? (
                    <Button
                      size="sm"
                      disabled={loadingId === user.id}
                      onClick={() => handleStatusChange(user.id, "APPROVED")}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
                    >
                      <Check className="w-4 h-4 mr-1" /> Mở khóa hoạt động
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={loadingId === user.id}
                      onClick={() => handleStatusChange(user.id, "LOCKED")}
                      className="w-full text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/10 border-gray-200 dark:border-slate-700 text-xs"
                    >
                      <X className="w-4 h-4 mr-1" /> Tạm khóa tài khoản
                    </Button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {userList.length === 0 && (
          <div className="px-6 py-12 text-center text-gray-500 dark:text-slate-500">
            <UserIcon className="w-10 h-10 text-gray-200 dark:text-slate-700 mb-3 mx-auto" />
            <p>Chưa có người dùng nào trong hệ thống.</p>
          </div>
        )}
      </div>

      {/* 2. GIAO DIỆN BẢNG DESKTOP (Từ md trở lên) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm">
        <thead className="bg-gray-50/80 dark:bg-[#080e15]/60 border-b border-gray-200 dark:border-[#1c2a3a] text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
          <tr>
            <th className="px-6 py-4">Thành viên</th>
            <th className="px-6 py-4">Vai trò</th>
            <th className="px-6 py-4">Trạng thái</th>
            <th className="px-6 py-4">Ngày đăng ký</th>
            {isSuperAdmin && <th className="px-6 py-4 text-right">Thao tác</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-[#1c2a3a]">
          {userList.map((user) => {
            const isMe = user.id === currentUserId;
            const isRootSuperAdmin = user.email.toLowerCase() === ROOT_SUPERADMIN_EMAIL.toLowerCase();

            return (
              <tr key={user.id} className="hover:bg-gray-50/50 dark:hover:bg-[#1c2a3a]/40 transition-colors bg-white dark:bg-[#0f1a26]">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#f0f5fa] dark:bg-[#1c2a3a] border border-[#0f2942]/15 dark:border-[#c29b38]/30 flex items-center justify-center shrink-0">
                      {user.role === "SUPERADMIN" ? (
                        <ShieldAlert className="w-5 h-5 text-[#0f2942] dark:text-[#f4d48b]" />
                      ) : (
                        <UserIcon className="w-5 h-5 text-gray-500 dark:text-slate-400" />
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-slate-50 flex items-center gap-2">
                        {user.name || "Chưa cập nhật"}
                        {isMe && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#0f2942] dark:bg-[#c29b38] text-white dark:text-[#080e15] tracking-widest uppercase">
                            Bạn
                          </span>
                        )}
                      </div>
                      <div className="text-gray-500 dark:text-slate-400 text-xs mt-0.5">{user.email}</div>
                    </div>
                  </div>
                </td>
                
                <td className="px-6 py-4 align-middle">
                  {isSuperAdmin && !isMe && !isRootSuperAdmin ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          disabled={loadingId === user.id}
                          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-gray-200 dark:border-[#1c2a3a] bg-white dark:bg-[#0f1a26] text-gray-800 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-[#152333] hover:border-gray-300 dark:hover:border-[#c29b38]/40 transition-all shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0f2942]/20 dark:focus:ring-[#f4d48b]/20 disabled:opacity-50"
                        >
                          {loadingId === user.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#c29b38]" />
                          ) : user.role === "SUPERADMIN" ? (
                            <ShieldAlert className="w-3.5 h-3.5 text-[#0f2942] dark:text-[#f4d48b]" />
                          ) : (
                            <UserIcon className="w-3.5 h-3.5 text-gray-500 dark:text-slate-400" />
                          )}
                          <span>
                            {user.role === "SUPERADMIN" ? "Quản trị viên" : "Tác giả"}
                          </span>
                          <ChevronDown className="w-3 h-3 text-gray-400 dark:text-slate-500 ml-0.5" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-44 bg-white dark:bg-[#0f1a26] border border-gray-200 dark:border-[#1c2a3a] p-1.5 rounded-xl shadow-lg">
                        <DropdownMenuItem
                          onClick={() => {
                            if (user.role !== "AUTHOR") handleRoleChange(user.id, "AUTHOR");
                          }}
                          className={`flex items-center justify-between px-3 py-2 text-xs rounded-lg cursor-pointer transition-colors ${
                            user.role === "AUTHOR"
                              ? "bg-[#0f2942]/10 dark:bg-[#f4d48b]/10 text-[#0f2942] dark:text-[#f4d48b] font-semibold"
                              : "text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-[#1c2a3a]"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <UserIcon className="w-4 h-4 text-gray-500 dark:text-slate-400" />
                            <span>Tác giả</span>
                          </div>
                          {user.role === "AUTHOR" && <Check className="w-3.5 h-3.5 text-[#0f2942] dark:text-[#f4d48b]" />}
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => {
                            if (user.role !== "SUPERADMIN") handleRoleChange(user.id, "SUPERADMIN");
                          }}
                          className={`flex items-center justify-between px-3 py-2 text-xs rounded-lg cursor-pointer transition-colors ${
                            user.role === "SUPERADMIN"
                              ? "bg-[#0f2942]/10 dark:bg-[#f4d48b]/10 text-[#0f2942] dark:text-[#f4d48b] font-semibold"
                              : "text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-[#1c2a3a]"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <ShieldAlert className="w-4 h-4 text-[#0f2942] dark:text-[#f4d48b]" />
                            <span>Quản trị viên</span>
                          </div>
                          {user.role === "SUPERADMIN" && <Check className="w-3.5 h-3.5 text-[#0f2942] dark:text-[#f4d48b]" />}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-800 dark:text-slate-200 bg-[#f0f5fa] dark:bg-[#1c2a3a] px-2.5 py-1.5 rounded-lg border border-gray-200/80 dark:border-[#1c2a3a] transition-colors">
                      {isRootSuperAdmin ? (
                        <>
                          <ShieldAlert className="w-3.5 h-3.5 text-[#0f2942] dark:text-[#f4d48b]" />
                          <span>Quản trị viên tối cao</span>
                        </>
                      ) : user.role === "SUPERADMIN" ? (
                        <>
                          <ShieldAlert className="w-3.5 h-3.5 text-[#0f2942] dark:text-[#f4d48b]" />
                          <span>Quản trị viên</span>
                        </>
                      ) : (
                        <>
                          <UserIcon className="w-3.5 h-3.5 text-gray-500 dark:text-slate-400" />
                          <span>Tác giả</span>
                        </>
                      )}
                    </span>
                  )}
                </td>

                <td className="px-6 py-4 align-middle">
                  {user.status === "APPROVED" && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-2.5 py-1 rounded-md w-fit">
                      <Check className="w-3.5 h-3.5" /> Đã duyệt
                    </div>
                  )}
                  {user.status === "PENDING" && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-2.5 py-1 rounded-md w-fit">
                      Chờ duyệt
                    </div>
                  )}
                  {user.status === "LOCKED" && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 px-2.5 py-1 rounded-md w-fit">
                      Đã khóa
                    </div>
                  )}
                  {user.status === "BANNED" && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-rose-800 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 px-2.5 py-1 rounded-md w-fit">
                      Bị cấm
                    </div>
                  )}
                </td>

                <td className="px-6 py-4 align-middle text-gray-500 dark:text-slate-500">
                  {new Date(user.createdAt).toLocaleDateString("vi-VN", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric"
                  })}
                </td>
                
                {isSuperAdmin && (
                  <td className="px-6 py-4 align-middle text-right">
                    {isRootSuperAdmin ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-2.5 py-1 rounded-md">
                        <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        Tài khoản gốc
                      </span>
                    ) : user.status === "PENDING" ? (
                      <Button
                        size="sm"
                        disabled={loadingId === user.id}
                        onClick={() => handleStatusChange(user.id, "APPROVED")}
                        className="bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] font-semibold text-xs cursor-pointer shadow-xs"
                      >
                        {loadingId === user.id ? "Đang xử lý..." : "Phê duyệt"}
                      </Button>
                    ) : user.status === "LOCKED" || user.status === "BANNED" ? (
                      <Button
                        size="sm"
                        disabled={loadingId === user.id || isMe}
                        onClick={() => handleStatusChange(user.id, "APPROVED")}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Check className="w-4 h-4 mr-1" /> Mở khóa
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={loadingId === user.id || isMe}
                        onClick={() => handleStatusChange(user.id, "LOCKED")}
                        className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/10 border-gray-200 dark:border-slate-700"
                      >
                        <X className="w-4 h-4 mr-1" /> Khóa
                      </Button>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
          
          {userList.length === 0 && (
            <tr>
              <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-slate-500">
                <div className="flex flex-col items-center justify-center">
                  <UserIcon className="w-10 h-10 text-gray-200 dark:text-slate-700 mb-3" />
                  <p>Chưa có người dùng nào trong hệ thống.</p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
    </div>
  );
}
