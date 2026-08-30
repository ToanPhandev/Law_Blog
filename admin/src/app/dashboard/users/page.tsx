import { PrismaClient } from "@prisma/client";
import { auth } from "@/auth";
import { UserTable } from "./UserTable";

const prisma = new PrismaClient();

export default async function UsersPage() {
  const session = await auth();
  const currentRole = (session?.user as any)?.role;
  const currentUserId = (session?.user as any)?.id;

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý Người dùng</h1>
          <p className="text-sm text-gray-500 mt-1">
            Danh sách tất cả tác giả và quản trị viên trong hệ thống.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm shadow-black/5">
          <span className="text-sm font-medium text-gray-700">Tổng cộng:</span>
          <span className="text-sm font-bold text-gray-900">{users.length}</span>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm shadow-black/5 border border-gray-200 overflow-hidden">
        <UserTable 
          users={users} 
          currentRole={currentRole} 
          currentUserId={currentUserId} 
        />
      </div>
    </div>
  );
}
