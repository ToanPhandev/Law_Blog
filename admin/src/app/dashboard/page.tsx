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
      <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-sm shadow-black/5 dark:shadow-black/20 border border-gray-200 dark:border-[#1c2a3a] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#0f2942] dark:text-slate-100">Xin chào, {session?.user?.name || "Bạn"}!</h2>
          <p className="text-gray-500 dark:text-slate-400 mt-1">
            Chào mừng bạn quay lại hệ thống quản trị. Hôm nay có rất nhiều công việc đang chờ.
          </p>
        </div>
        <div className="bg-[#fdf4df] dark:bg-[#c29b38]/15 border border-[#c29b38]/30 dark:border-[#c29b38]/40 px-3.5 py-1.5 rounded-lg flex flex-col items-end transition-colors">
          <span className="text-[10px] text-[#85631e] dark:text-[#f4d48b] font-semibold uppercase tracking-wider">Vai trò</span>
          <span className="text-sm font-bold text-[#0f2942] dark:text-[#f4d48b]">
            {role === "SUPERADMIN" ? "Quản trị viên" : "Tác giả"}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-sm shadow-black/5 dark:shadow-black/20 border border-gray-200 dark:border-[#1c2a3a] p-6 transition-colors">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-500 dark:text-slate-400">{stat.name}</span>
              <div className="p-2 bg-[#f0f5fa] dark:bg-[#1c2a3a] border border-[#c29b38]/20 dark:border-[#c29b38]/30 rounded-lg">
                <stat.icon className="w-5 h-5 text-[#0f2942] dark:text-[#f4d48b]" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#0f2942] dark:text-slate-100">{stat.value}</span>
              <span className={`text-sm font-medium ${stat.changeType === 'positive' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Placeholder for Recent Activity */}
      <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-sm shadow-black/5 dark:shadow-black/20 border border-gray-200 dark:border-[#1c2a3a] p-6 transition-colors">
        <h3 className="font-serif text-lg font-semibold text-[#0f2942] dark:text-slate-100 mb-4">Hoạt động gần đây</h3>
        <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-slate-400">
          <FileText className="w-12 h-12 text-gray-200 dark:text-slate-700 mb-3" />
          <p>Chưa có hoạt động nào được ghi nhận.</p>
        </div>
      </div>
    </div>
  );
}
