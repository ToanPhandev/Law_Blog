import { auth } from "@/auth";
import { prisma } from "@law-blog/database";
import { Users, FileText, Scale, TrendingUp, Eye, BarChart3, ArrowRight, FolderOpen, BookOpen, Plus } from "lucide-react";
import Link from "next/link";
import { AnalyticsChart } from "@/components/dashboard/AnalyticsChart";
import { getViewStatsAction } from "@/app/actions/stats";

export default async function DashboardPage() {
  const session = await auth();
  const role = (session?.user as any)?.role;
  const userEmail = session?.user?.email || "";
  const isSuperAdmin = role === "SUPERADMIN";

  // 1. Thực hiện các truy vấn CSDL đồng thời
  const [
    totalViewsAgg,
    myViewsAgg,
    totalPostsCount,
    myPostsCount,
    categoriesData,
    topPosts,
    initialStats
  ] = await Promise.all([
    // Tổng lượt xem toàn trang
    prisma.post.aggregate({
      _sum: { viewCount: true },
    }),
    // Lượt xem bài của riêng tác giả đăng nhập
    prisma.post.aggregate({
      where: { author: { email: userEmail } },
      _sum: { viewCount: true },
    }),
    // Tổng số bài viết toàn trang
    prisma.post.count(),
    // Số bài viết của tác giả
    prisma.post.count({
      where: { author: { email: userEmail } },
    }),
    // Danh sách toàn bộ chuyên mục và các bài viết thuộc chuyên mục đó
    prisma.category.findMany({
      include: {
        posts: {
          select: { id: true, viewCount: true, published: true },
        },
      },
      orderBy: { name: "asc" },
    }),
    // Top 5 bài viết có lượt xem cao nhất
    prisma.post.findMany({
      where: isSuperAdmin ? {} : { author: { email: userEmail } },
      orderBy: { viewCount: "desc" },
      take: 5,
      include: {
        author: { select: { name: true, email: true } },
        categories: { select: { name: true } },
      },
    }),
    // Dữ liệu ban đầu cho biểu đồ lượt đọc (7 ngày gần nhất)
    getViewStatsAction({ period: "7d", scope: "all" }),
  ]);

  const totalViews = totalViewsAgg._sum.viewCount || 0;
  const myViews = myViewsAgg._sum.viewCount || 0;
  const myViewsPercentage = totalViews > 0 ? Math.round((myViews / totalViews) * 100) : 0;

  // 2. Tính toán số liệu thống kê cho các chuyên mục bài viết
  const categoryStats = categoriesData.map((cat) => {
    const postCount = cat.posts.filter((p) => p.published).length;
    const viewCount = cat.posts.reduce((sum, p) => sum + (p.viewCount || 0), 0);
    return {
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      postCount,
      viewCount,
    };
  });

  const totalCategoryViews = categoryStats.reduce((sum, c) => sum + c.viewCount, 0);

  // Lĩnh vực có lượt đọc cao nhất
  const sortedCategories = [...categoryStats].sort((a, b) => b.viewCount - a.viewCount);
  const topCategory = sortedCategories[0] || { name: "Chưa có", slug: "", postCount: 0, viewCount: 0 };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-sm shadow-black/5 dark:shadow-black/20 border border-gray-200 dark:border-[#1c2a3a] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#0f2942] dark:text-slate-100">
            Xin chào, {session?.user?.name || "Bạn"}!
          </h2>
          <p className="text-gray-500 dark:text-slate-400 mt-1">
            Chào mừng bạn quay lại hệ thống quản trị Công Nhân Pháp Lý. Dưới đây là thống kê lượt xem và bài viết theo thời gian thực.
          </p>
        </div>
        <div className="bg-[#f0f5fa] dark:bg-[#c29b38]/15 border border-[#0f2942]/20 dark:border-[#c29b38]/40 px-3.5 py-1.5 rounded-lg flex flex-col items-start text-left transition-colors">
          <span className="text-[10px] text-gray-500 dark:text-[#f4d48b] font-semibold uppercase tracking-wider">Vai trò</span>
          <span className="text-sm font-bold text-[#0f2942] dark:text-[#f4d48b]">
            {isSuperAdmin ? "Quản trị viên (SUPERADMIN)" : "Tác giả (AUTHOR)"}
          </span>
        </div>
      </div>

      {/* 4 Thẻ Thống kê KPI Chính */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Thẻ 1: Lượt xem bài của bạn */}
        <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-sm shadow-black/5 dark:shadow-black/20 border border-gray-200 dark:border-[#1c2a3a] p-6 transition-colors">
          <div className="flex items-start justify-between gap-3 mb-4">
            <span className="text-sm font-medium text-gray-500 dark:text-slate-400 leading-snug">Lượt xem bài của bạn</span>
            <div className="p-2 bg-[#f0f5fa] dark:bg-[#c29b38]/20 border border-[#0f2942]/20 dark:border-[#c29b38]/30 rounded-lg shrink-0 transition-colors">
              <Eye className="w-5 h-5 text-[#0f2942] dark:text-[#f4d48b]" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-serif text-3xl font-bold text-[#0f2942] dark:text-slate-100">
              {myViews.toLocaleString("vi-VN")}
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {myViewsPercentage > 0 ? `${myViewsPercentage}% toàn trang` : `${myPostsCount} bài`}
            </span>
          </div>
          <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">
            Tổng lượt độc giả đã đọc các bài viết của bạn
          </p>
        </div>

        {/* Thẻ 2: Tổng lượt xem toàn trang */}
        <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-sm shadow-black/5 dark:shadow-black/20 border border-gray-200 dark:border-[#1c2a3a] p-6 transition-colors">
          <div className="flex items-start justify-between gap-3 mb-4">
            <span className="text-sm font-medium text-gray-500 dark:text-slate-400 leading-snug">Tổng lượt xem toàn trang</span>
            <div className="p-2 bg-[#f0f5fa] dark:bg-[#1c2a3a] border border-[#0f2942]/20 dark:border-[#c29b38]/30 rounded-lg shrink-0">
              <TrendingUp className="w-5 h-5 text-[#0f2942] dark:text-[#f4d48b]" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-serif text-3xl font-bold text-[#0f2942] dark:text-slate-100">
              {totalViews.toLocaleString("vi-VN")}
            </span>
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Toàn hệ thống
            </span>
          </div>
          <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">
            Lượng độc giả tiếp cận tất cả bài viết trên trang
          </p>
        </div>

        {/* Thẻ 3: Bài viết của bạn */}
        <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-sm shadow-black/5 dark:shadow-black/20 border border-gray-200 dark:border-[#1c2a3a] p-6 transition-colors">
          <div className="flex items-start justify-between gap-3 mb-4">
            <span className="text-sm font-medium text-gray-500 dark:text-slate-400 leading-snug">Bài viết của bạn</span>
            <div className="p-2 bg-[#f0f5fa] dark:bg-[#1c2a3a] border border-[#0f2942]/20 dark:border-[#c29b38]/30 rounded-lg shrink-0">
              <FileText className="w-5 h-5 text-[#0f2942] dark:text-[#f4d48b]" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-serif text-3xl font-bold text-[#0f2942] dark:text-slate-100">
              {myPostsCount}
            </span>
            <span className="text-xs font-semibold text-gray-500 dark:text-slate-400">
              / {totalPostsCount} bài toàn trang
            </span>
          </div>
          <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">
            Số lượng bài viết bạn đã soạn và xuất bản
          </p>
        </div>

        {/* Thẻ 4: Lĩnh vực được quan tâm nhất */}
        <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-sm shadow-black/5 dark:shadow-black/20 border border-gray-200 dark:border-[#1c2a3a] p-6 transition-colors">
          <div className="flex items-start justify-between gap-3 mb-4">
            <span className="text-sm font-medium text-gray-500 dark:text-slate-400 leading-snug">Lĩnh vực dẫn đầu</span>
            <div className="p-2 bg-[#f0f5fa] dark:bg-[#c29b38]/20 border border-[#0f2942]/20 dark:border-[#c29b38]/30 rounded-lg shrink-0 transition-colors">
              <Scale className="w-5 h-5 text-[#0f2942] dark:text-[#f4d48b]" />
            </div>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-serif text-base sm:text-lg font-bold text-[#0f2942] dark:text-[#f4d48b] break-words leading-snug" title={topCategory.name}>
              {topCategory.viewCount > 0 ? topCategory.name : "Đang cập nhật"}
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
              {topCategory.viewCount > 0 ? `${topCategory.viewCount.toLocaleString("vi-VN")} lượt xem` : "Chưa có lượt đọc"}
            </span>
          </div>
          <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">
            Thể loại bài viết thu hút nhiều độc giả nhất
          </p>
        </div>
      </div>

      {/* Biểu đồ Thống kê Lượt đọc Đa chế độ (Đường / Cột) */}
      <AnalyticsChart
        initialData={initialStats.data}
        initialTotalViews={initialStats.totalViews}
      />

      {/* Khối Thống kê Chi tiết: Lượt truy cập theo 4 Lĩnh vực bài viết */}
      <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-sm shadow-black/5 dark:shadow-black/20 border border-gray-200 dark:border-[#1c2a3a] p-6 transition-colors">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#0f2942] dark:text-slate-100 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#0f2942] dark:text-[#c29b38] shrink-0 transition-colors" />
              Lượt truy cập theo Chuyên mục bài viết
            </h3>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
              Thống kê mức độ quan tâm của độc giả theo từng thể loại chuyên môn pháp lý.
            </p>
          </div>
          <Link
            href="/dashboard/categories"
            className="text-xs font-semibold text-[#0f2942] hover:text-[#1d4ed8] dark:text-[#f4d48b] dark:hover:text-[#fde68a] inline-flex items-center gap-1 transition-colors"
          >
            Quản lý chuyên mục <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categoryStats.map((item, index) => {
            const percentage = totalCategoryViews > 0 ? Math.round((item.viewCount / totalCategoryViews) * 100) : 0;
            return (
              <Link
                key={item.slug}
                href={`/dashboard/posts?category=${item.slug}`}
                title={`Xem danh sách bài viết thuộc chuyên mục "${item.name}"`}
                className="group p-4 rounded-xl border border-gray-100 dark:border-[#1c2a3a]/80 bg-[#f8fafc]/60 dark:bg-[#080e15]/40 hover:border-[#0f2942]/50 dark:hover:border-[#c29b38]/60 hover:bg-white dark:hover:bg-[#0f1a26] hover:shadow-md hover:shadow-[#0f2942]/5 dark:hover:shadow-black/30 transition-all duration-200 block"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#0f2942]/20 bg-[#f0f5fa] dark:border-[#c29b38]/40 dark:bg-[#c29b38]/15 text-xs font-bold text-[#0f2942] dark:text-[#f4d48b] group-hover:scale-105 transition-transform mt-0.5">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-[#0f2942] dark:text-slate-100 group-hover:text-[#1d4ed8] dark:group-hover:text-[#f4d48b] transition-colors break-words leading-snug">
                        {item.name}
                      </h4>
                      <span className="text-xs text-gray-500 dark:text-slate-400 mt-1 block">
                        {item.postCount} bài viết đã xuất bản
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <span className="font-serif text-base font-bold text-[#0f2942] dark:text-[#f4d48b] block">
                        {item.viewCount.toLocaleString("vi-VN")}
                      </span>
                      <span className="block text-[11px] text-gray-400 dark:text-slate-500">
                        lượt xem ({percentage}%)
                      </span>
                    </div>
                    <div className="p-1 rounded-lg bg-gray-100 dark:bg-[#1c2a3a] text-gray-400 dark:text-slate-400 group-hover:text-[#0f2942] dark:group-hover:text-[#f4d48b] group-hover:bg-[#f0f5fa] dark:group-hover:bg-[#c29b38]/20 transition-all">
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3 w-full bg-gray-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-[#0f2942] dark:bg-[#c29b38] h-2 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(percentage, item.postCount > 0 ? 5 : 0)}%` }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Khối Bài viết có lượt đọc cao nhất */}
      <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-sm shadow-black/5 dark:shadow-black/20 border border-gray-200 dark:border-[#1c2a3a] p-6 transition-colors">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#0f2942] dark:text-slate-100 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#0f2942] dark:text-[#c29b38] shrink-0 transition-colors" />
              Bài viết được đọc nhiều nhất {isSuperAdmin ? "(Toàn trang)" : "(Của bạn)"}
            </h3>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
              Danh sách các bài viết đang thu hút sự chú ý nhiều nhất từ cộng đồng độc giả.
            </p>
          </div>
          <Link
            href="/dashboard/posts/new"
            className="inline-flex items-center gap-1.5 bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#e5c058] dark:text-[#080e15] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Soạn bài mới</span>
          </Link>
        </div>

        {topPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-slate-400">
            <FileText className="w-12 h-12 text-gray-300 dark:text-slate-700 mb-3" />
            <p>Chưa có bài viết nào được ghi nhận lượt xem.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800/80">
            {topPosts.map((post, idx) => (
              <div
                key={post.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/50 dark:hover:bg-slate-800/30 px-3 rounded-lg transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-slate-800 text-xs font-semibold text-gray-600 dark:text-slate-300">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <Link
                      href={`/dashboard/posts/${post.id}/edit`}
                      className="font-serif text-sm font-bold text-[#0f2942] hover:text-[#b45309] dark:text-slate-100 dark:hover:text-[#f4d48b] line-clamp-1 transition-colors"
                      title={post.title}
                    >
                      {post.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-gray-400 dark:text-slate-500">
                      {isSuperAdmin && post.author?.name && (
                        <span>Tác giả: {post.author.name}</span>
                      )}
                      {post.categories.length > 0 && (
                        <>
                          <span>•</span>
                          <span className="text-[#85631e] dark:text-[#f4d48b]">
                            {post.categories.map((c) => c.name).join(", ")}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>{post.viewCount.toLocaleString("vi-VN")} lượt xem</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
