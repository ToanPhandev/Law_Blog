import { auth } from "@/auth";
import { Users, FileText, Scale, TrendingUp } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  const role = (session?.user as any)?.role;

  const stats = [
    { name: "Tổng bài viết", value: "128", icon: FileText, change: "+12%", changeType: "positive" },
    { name: "Tác giả", value: "14", icon: Users, change: "+3", changeType: "positive" },
    { name: "Lượt truy cập", value: "45.2K", icon: TrendingUp, change: "+24%", changeType: "positive" },
    { name: "Văn bản Luật", value: "342", icon: Scale, change: "+8", changeType: "positive" },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-white rounded-xl shadow-sm shadow-black/5 border border-gray-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Xin chào, {session?.user?.name || "Bạn"}!</h2>
          <p className="text-gray-500 mt-1">
            Chào mừng bạn quay lại hệ thống quản trị. Hôm nay có rất nhiều công việc đang chờ.
          </p>
        </div>
        <div className="bg-gray-100 px-4 py-2 rounded-lg border border-gray-200 flex flex-col items-end">
          <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Vai trò</span>
          <span className="text-sm font-bold text-gray-900">
            {role === "SUPERADMIN" ? "Quản trị viên" : "Tác giả"}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white rounded-xl shadow-sm shadow-black/5 border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-500">{stat.name}</span>
              <div className="p-2 bg-gray-50 rounded-lg">
                <stat.icon className="w-5 h-5 text-gray-700" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-gray-900">{stat.value}</span>
              <span className={`text-sm font-medium ${stat.changeType === 'positive' ? 'text-emerald-600' : 'text-red-600'}`}>
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Placeholder for Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm shadow-black/5 border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Hoạt động gần đây</h3>
        <div className="flex flex-col items-center justify-center py-12 text-gray-500">
          <FileText className="w-12 h-12 text-gray-200 mb-3" />
          <p>Chưa có hoạt động nào được ghi nhận.</p>
        </div>
      </div>
    </div>
  );
}
