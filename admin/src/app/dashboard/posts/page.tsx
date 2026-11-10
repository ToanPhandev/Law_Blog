import { Suspense } from "react";
import { auth } from "@/auth";
import { prisma } from "@law-blog/database";
import { Plus } from "lucide-react";
import Link from "next/link";
import { PostTableWithFilter } from "@/components/posts/PostTableWithFilter";

interface PostsPageProps {
  searchParams?: Promise<{ category?: string }>;
}

export default async function PostsPage(props: PostsPageProps) {
  const session = await auth();
  const currentRole = session?.user?.role;
  const currentUserId = session?.user?.id;
  const isSuperAdmin = currentRole === "SUPERADMIN";

  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const initialCategory = searchParams?.category || "";

  const [posts, categoriesData] = await Promise.all([
    prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { name: true, email: true } },
        categories: { select: { id: true, name: true, slug: true } },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        posts: { select: { id: true } },
      },
    }),
  ]);

  const categories = categoriesData.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    postCount: c.posts.length,
  }));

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

      {/* Posts Table with Interactive Filters */}
      <Suspense
        fallback={
          <div className="bg-white dark:bg-[#0f1a26] p-8 rounded-xl border border-gray-200 dark:border-[#1c2a3a] text-center text-gray-500 dark:text-slate-400">
            Đang tải danh sách bài viết và bộ lọc...
          </div>
        }
      >
        <PostTableWithFilter
          initialPosts={posts}
          categories={categories}
          initialCategory={initialCategory}
          currentUserId={currentUserId}
          isSuperAdmin={isSuperAdmin}
        />
      </Suspense>
    </div>
  );
}
