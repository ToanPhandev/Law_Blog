import { prisma } from "@law-blog/database";
import { auth } from "@/auth";
import { UserTable } from "./UserTable";

export default async function UsersPage() {
  const session = await auth();
  const currentRole = session?.user?.role;
  const currentUserId = session?.user?.id;

  if (currentRole !== "SUPERADMIN" || !currentUserId) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-50 mb-2">Truy cập bị từ chối</h2>
        <p className="text-gray-500 dark:text-slate-400">Bạn không có quyền truy cập vào khu vực quản lý người dùng.</p>
      </div>
    );
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    }
  });

  const rootSuperAdminEmail = (
    process.env.ROOT_SUPERADMIN_EMAIL ||
    process.env.INITIAL_SUPERADMIN_EMAIL ||
    ""
  )
    .trim()
    .toLowerCase();

  const usersWithFlags = users.map((user) => ({
    ...user,
    isRootSuperAdmin:
      Boolean(rootSuperAdminEmail) &&
      user.email.toLowerCase() === rootSuperAdminEmail,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#0f2942] dark:text-slate-50">Quản lý Người dùng</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Danh sách tất cả tác giả và quản trị viên trong hệ thống.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white dark:bg-[#0f1a26] px-4 py-2 rounded-lg border border-gray-200 dark:border-[#1c2a3a] shadow-xs transition-colors">
          <span className="text-sm font-medium text-gray-700 dark:text-slate-400">Tổng cộng:</span>
          <span className="text-sm font-bold text-[#0f2942] dark:text-[#f4d48b]">{users.length}</span>
        </div>
      </div>

      <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-xs border border-gray-200 dark:border-[#1c2a3a] overflow-hidden transition-colors">
        <UserTable 
          users={usersWithFlags} 
          currentRole={currentRole} 
          currentUserId={currentUserId} 
        />
      </div>
    </div>
  );
}
