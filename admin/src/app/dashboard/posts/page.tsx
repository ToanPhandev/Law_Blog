import { auth } from "@/auth";
import { prisma } from "@law-blog/database";
import { FileText, Plus, Eye, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import { PostRowActions } from "@/components/posts/PostRowActions";

export default async function PostsPage() {
  const session = await auth();
  const currentRole = session?.user?.role;
  const currentUserId = session?.user?.id;
  const isSuperAdmin = currentRole === "SUPERADMIN";

  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { name: true, email: true } },
      categories: { select: { name: true } },
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#0f2942] dark:text-slate-50">Quản lý Bài viết</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Danh sách tất cả bài viết pháp lý được xuất bản và bản nháp trong hệ thống.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-[#0f1a26] px-4 py-2 rounded-lg border border-gray-200 dark:border-[#1c2a3a] shadow-xs transition-colors text-sm">
            <span className="text-gray-500 dark:text-slate-400">Tổng bài viết: </span>
            <span className="font-bold text-[#0f2942] dark:text-[#f4d48b]">{posts.length}</span>
          </div>
          <Link
            href="/dashboard/posts/new"
            className="flex items-center gap-2 bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] px-4 py-2 rounded-lg font-semibold text-sm transition-all shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Soạn bài mới
          </Link>
        </div>
      </div>

      {/* Posts List / Table */}
      <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-xs border border-gray-200 dark:border-[#1c2a3a] overflow-hidden transition-colors">
        {posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-[#1c2a3a] flex items-center justify-center mb-3">
              <FileText className="w-6 h-6 text-gray-400 dark:text-slate-500" />
            </div>
            <h3 className="font-serif text-base font-semibold text-[#0f2942] dark:text-slate-100">
              Chưa có bài viết nào
            </h3>
            <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm mt-1 mb-4">
              Bắt đầu tạo bài viết pháp lý đầu tiên để xuất bản lên trang blog độc giả.
            </p>
            <Link
              href="/dashboard/posts/new"
              className="inline-flex items-center gap-2 bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] px-4 py-2 rounded-lg font-semibold text-sm transition-all shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Soạn bài viết đầu tiên
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600 dark:text-slate-400">
              <thead className="bg-gray-50/80 dark:bg-[#1c2a3a]/60 text-xs uppercase font-semibold text-gray-500 dark:text-slate-300 border-b border-gray-200 dark:border-[#1c2a3a]">
                <tr>
                  <th className="px-6 py-3.5">Bài viết</th>
                  <th className="px-6 py-3.5">Tác giả</th>
                  <th className="px-6 py-3.5">Chuyên mục</th>
                  <th className="px-6 py-3.5 text-center">Trạng thái</th>
                  <th className="px-6 py-3.5 text-center">Lượt xem</th>
                  <th className="px-6 py-3.5 text-center">Ngày tạo</th>
                  <th className="px-6 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-[#1c2a3a]">
                {posts.map((post) => (
                  <tr
                    key={post.id}
                    className="hover:bg-gray-50/50 dark:hover:bg-[#1c2a3a]/40 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {post.coverImage ? (
                          <img
                            src={post.coverImage}
                            alt=""
                            className="w-12 h-12 rounded-lg object-cover border border-gray-200 dark:border-[#1c2a3a] shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-[#1c2a3a] border border-gray-200 dark:border-[#1c2a3a] flex items-center justify-center shrink-0 text-gray-400">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                        )}
                        <div className="max-w-xs sm:max-w-sm truncate">
                          <Link
                            href={`/dashboard/posts/${post.id}/edit`}
                            className="font-serif font-bold text-[#0f2942] dark:text-slate-100 hover:text-[#b45309] dark:hover:text-[#f4d48b] transition-colors block truncate"
                          >
                            {post.title}
                          </Link>
                          <span className="text-xs text-gray-400 dark:text-slate-500 block truncate mt-0.5">
                            /blog/{post.slug}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium">
                      {post.author?.name || post.author?.email || "Chưa rõ"}
                    </td>
                    <td className="px-6 py-4">
                      {post.categories.length > 0 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-[#f0f5fa] dark:bg-[#c29b38]/15 text-[#0f2942] dark:text-[#f4d48b] border border-[#0f2942]/15 dark:border-[#c29b38]/30 transition-colors">
                          {post.categories[0].name}
                        </span>
                      ) : (
                        <span className="text-gray-400 dark:text-slate-500 text-xs">Mặc định</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {post.published ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 transition-colors">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          Đã xuất bản
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                          Bản nháp
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="flex items-center justify-center gap-1 text-xs">
                        <Eye className="w-3.5 h-3.5 text-gray-400" />
                        {post.viewCount}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center text-gray-400 text-xs">
                      {new Date(post.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <PostRowActions
                        post={{
                          id: post.id,
                          title: post.title,
                          slug: post.slug,
                          published: post.published,
                          authorId: post.authorId,
                        }}
                        currentUserId={currentUserId}
                        isSuperAdmin={isSuperAdmin}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
