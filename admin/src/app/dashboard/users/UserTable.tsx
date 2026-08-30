"use client";

import { useState } from "react";
import { updateUserStatus, updateUserRole } from "@/app/actions/user";
import { Check, X, ShieldAlert, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type User = {
  id: string;
  name: string | null;
  email: string;
  role: "SUPERADMIN" | "AUTHOR";
  status: "APPROVED" | "PENDING";
  createdAt: Date;
};

export function UserTable({
  users,
  currentRole,
  currentUserId,
}: {
  users: User[];
  currentRole: string;
  currentUserId: string;
}) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleStatusChange = async (userId: string, newStatus: "APPROVED" | "PENDING") => {
    setLoadingId(userId);
    const res = await updateUserStatus(userId, newStatus);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Đã cập nhật trạng thái");
    }
    setLoadingId(null);
  };

  const handleRoleChange = async (userId: string, newRole: "SUPERADMIN" | "AUTHOR") => {
    if (!confirm("Bạn có chắc chắn muốn thay đổi quyền của người này?")) return;
    setLoadingId(userId);
    const res = await updateUserRole(userId, newRole);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Đã phân quyền thành công");
    }
    setLoadingId(null);
  };

  const isSuperAdmin = currentRole === "SUPERADMIN";

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm text-gray-600 dark:text-slate-400">
        <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-800 text-gray-900 dark:text-slate-300 font-medium text-xs uppercase tracking-wider">
          <tr>
            <th className="px-6 py-4">Tài khoản</th>
            <th className="px-6 py-4">Vai trò</th>
            <th className="px-6 py-4">Trạng thái</th>
            <th className="px-6 py-4">Ngày đăng ký</th>
            {isSuperAdmin && <th className="px-6 py-4 text-right">Thao tác</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-slate-800">
          {users.map((user) => {
            const isMe = user.id === currentUserId;

            return (
              <tr key={user.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition-colors bg-white dark:bg-slate-900">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                      {user.role === "SUPERADMIN" ? (
                        <ShieldAlert className="w-5 h-5 text-gray-600 dark:text-slate-400" />
                      ) : (
                        <UserIcon className="w-5 h-5 text-gray-500 dark:text-slate-500" />
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-slate-50 flex items-center gap-2">
                        {user.name || "Chưa cập nhật"}
                        {isMe && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-gray-900 dark:bg-slate-700 text-white dark:text-slate-100 tracking-widest uppercase">
                            Bạn
                          </span>
                        )}
                      </div>
                      <div className="text-gray-500 dark:text-slate-500 text-xs mt-0.5">{user.email}</div>
                    </div>
                  </div>
                </td>
                
                <td className="px-6 py-4 align-middle">
                  {isSuperAdmin && !isMe ? (
                    <select
                      disabled={loadingId === user.id}
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value as any)}
                      className="text-xs font-medium border border-gray-200 dark:border-slate-700 rounded-md text-gray-900 dark:text-slate-100 focus:ring-2 focus:ring-gray-900 dark:focus:ring-slate-500 focus:border-transparent px-2 py-1.5 bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors cursor-pointer outline-none"
                    >
                      <option value="AUTHOR">Tác giả</option>
                      <option value="SUPERADMIN">Quản trị viên</option>
                    </select>
                  ) : (
                    <span className="text-xs font-medium text-gray-900 dark:text-slate-200 bg-gray-100 dark:bg-slate-800 px-2.5 py-1 rounded-md border border-gray-200 dark:border-slate-700">
                      {user.role === "SUPERADMIN" ? "Quản trị viên" : "Tác giả"}
                    </span>
                  )}
                </td>

                <td className="px-6 py-4 align-middle">
                  {user.status === "APPROVED" ? (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-2.5 py-1 rounded-md w-fit">
                      <Check className="w-3.5 h-3.5" /> Đã duyệt
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-2.5 py-1 rounded-md w-fit">
                      Chờ duyệt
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
                    {user.status === "PENDING" ? (
                      <Button
                        size="sm"
                        disabled={loadingId === user.id}
                        onClick={() => handleStatusChange(user.id, "APPROVED")}
                      >
                        {loadingId === user.id ? "Đang xử lý..." : "Phê duyệt"}
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={loadingId === user.id || isMe}
                        onClick={() => handleStatusChange(user.id, "PENDING")}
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
          
          {users.length === 0 && (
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
  );
}
