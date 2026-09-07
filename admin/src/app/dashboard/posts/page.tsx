import { auth } from "@/auth";
import { PrismaClient } from "@prisma/client";
import { FileText, Plus, Eye, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import { PostRowActions } from "@/components/posts/PostRowActions";

const prisma = new PrismaClient();

export default async function PostsPage() {
  const session = await auth();
  const currentRole = (session?.user as any)?.role;
  const currentUserId = (session?.user as any)?.id;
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-50">Quản lý Bài viết</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Danh sách tất cả bài viết pháp lý được xuất bản và bản nháp trong hệ thống.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-slate-900 px-4 py-2 rounded-lg border border-gray-200 dark:border-slate-800 shadow-sm transition-colors text-sm">
            <span className="text-gray-500 dark:text-slate-400">Tổng bài viết: </span>
            <span className="font-bold text-gray-900 dark:text-slate-50">{posts.length}</span>
          </div>
          <Link
            href="/dashboard/posts/new"
            className="flex items-center gap-2 bg-[#1E3A8A] dark:bg-blue-500 hover:bg-[#152C69] dark:hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all shadow-sm shadow-blue-900/10"
          >
            <Plus className="w-4 h-4" />
            Soạn bài mới
          </Link>
        </div>
      </div>

      {/* Posts List / Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden transition-colors">
        {posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-slate-800 flex items-center justify-center mb-3">
              <FileText className="w-6 h-6 text-gray-400 dark:text-slate-500" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100">
              Chưa có bài viết nào
            </h3>
            <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm mt-1 mb-4">
              Bắt đầu tạo bài viết pháp lý đầu tiên để xuất bản lên trang blog độc giả.
            </p>
            <Link
              href="/dashboard/posts/new"
              className="inline-flex items-center gap-2 bg-[#1E3A8A] dark:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-[#152C69] transition-all"
            >
              <Plus className="w-4 h-4" />
              Soạn bài viết đầu tiên
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600 dark:text-slate-400">
              <thead className="bg-gray-50 dark:bg-slate-800/60 text-xs uppercase font-semibold text-gray-500 dark:text-slate-400 border-b border-gray-200 dark:border-slate-800">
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
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {posts.map((post) => (
                  <tr
                    key={post.id}
                    className="hover:bg-gray-50/50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {post.coverImage ? (
                          <img
                            src={post.coverImage}
                            alt=""
                            className="w-12 h-12 rounded-lg object-cover border border-gray-200 dark:border-slate-700 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 flex items-center justify-center shrink-0 text-gray-400">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                        )}
                        <div className="max-w-xs sm:max-w-sm truncate">
                          <Link
                            href={`/dashboard/posts/${post.id}/edit`}
                            className="font-semibold text-gray-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors block truncate"
                          >
                            {post.title}
                          </Link>
                          <span className="text-xs text-gray-400 block truncate mt-0.5">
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
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                          {post.categories[0].name}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">Mặc định</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {post.published ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          Đã xuất bản
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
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
