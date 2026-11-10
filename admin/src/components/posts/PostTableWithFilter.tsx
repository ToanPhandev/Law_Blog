"use client";

import { useState, useMemo, useTransition } from "react";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  FileText,
  Eye,
  Image as ImageIcon,
  Search,
  X,
  RotateCcw,
  Tag,
  Calendar as CalendarIcon,
} from "lucide-react";
import { PostRowActions } from "@/components/posts/PostRowActions";
import { CategoryMultiSelect, CategoryOption } from "@/components/posts/CategoryMultiSelect";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateRangePicker, DateRange } from "@/components/ui/date-range-picker";

export interface PostItem {
  id: string;
  title: string;
  slug: string;
  coverImage: string | null;
  published: boolean;
  viewCount: number;
  createdAt: Date | string;
  authorId: string;
  author: {
    name: string | null;
    email: string;
  } | null;
  categories: {
    id: string;
    name: string;
    slug: string;
  }[];
}

interface PostTableWithFilterProps {
  initialPosts: PostItem[];
  categories: CategoryOption[];
  initialCategory?: string;
  currentUserId?: string;
  isSuperAdmin?: boolean;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}

export function PostTableWithFilter({
  initialPosts,
  categories,
  initialCategory = "",
  currentUserId,
  isSuperAdmin,
}: PostTableWithFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Đọc danh sách categories từ searchParams (hỗ trợ phân tách bằng dấu phẩy)
  const initialCategorySlugs = useMemo(() => {
    const fromUrl = searchParams?.get("category");
    if (fromUrl) {
      return fromUrl.split(",").map((s) => s.trim()).filter(Boolean);
    }
    if (initialCategory) {
      return initialCategory.split(",").map((s) => s.trim()).filter(Boolean);
    }
    return [];
  }, [searchParams, initialCategory]);

  const [selectedCategorySlugs, setSelectedCategorySlugs] = useState<string[]>(initialCategorySlugs);
  const [selectedStatus, setSelectedStatus] = useState<"all" | "published" | "draft">("all");
  const [dateRange, setDateRange] = useState<DateRange>({ startDate: "", endDate: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const [, startTransition] = useTransition();

  // Đồng bộ category lên URL
  const handleCategoriesChange = (slugs: string[]) => {
    setSelectedCategorySlugs(slugs);
    startTransition(() => {
      const params = new URLSearchParams(searchParams?.toString() || "");
      if (slugs.length > 0) {
        params.set("category", slugs.join(","));
      } else {
        params.delete("category");
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  };

  // Xóa từng chuyên mục khỏi bộ lọc
  const handleRemoveCategory = (slugToRemove: string) => {
    handleCategoriesChange(selectedCategorySlugs.filter((s) => s !== slugToRemove));
  };

  // Xóa tất cả bộ lọc
  const handleClearAllFilters = () => {
    setSearchQuery("");
    setSelectedStatus("all");
    setDateRange({ startDate: "", endDate: "" });
    handleCategoriesChange([]);
  };

  // Lọc bài viết
  const filteredPosts = useMemo(() => {
    return initialPosts.filter((post) => {
      // 1. Lọc theo nhiều chuyên mục (Multi-select)
      if (selectedCategorySlugs.length > 0) {
        const matchesAny = post.categories.some((c) => selectedCategorySlugs.includes(c.slug));
        if (!matchesAny) return false;
      }

      // 2. Lọc theo trạng thái xuất bản
      if (selectedStatus === "published" && !post.published) return false;
      if (selectedStatus === "draft" && post.published) return false;

      // 3. Lọc theo khoảng ngày tạo tùy chỉnh
      if (dateRange.startDate) {
        const postDate = new Date(post.createdAt);
        const y = postDate.getFullYear();
        const m = String(postDate.getMonth() + 1).padStart(2, "0");
        const d = String(postDate.getDate()).padStart(2, "0");
        const postDateStr = `${y}-${m}-${d}`;

        if (postDateStr < dateRange.startDate) return false;
        if (dateRange.endDate && postDateStr > dateRange.endDate) return false;
      }

      // 4. Lọc theo từ khóa tìm kiếm
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const matchTitle = post.title.toLowerCase().includes(query);
        const matchSlug = post.slug.toLowerCase().includes(query);
        const matchAuthor = (post.author?.name || post.author?.email || "").toLowerCase().includes(query);
        if (!matchTitle && !matchSlug && !matchAuthor) return false;
      }

      return true;
    });
  }, [initialPosts, selectedCategorySlugs, selectedStatus, dateRange, searchQuery]);

  const hasActiveFilter = Boolean(
    selectedCategorySlugs.length > 0 ||
    selectedStatus !== "all" ||
    dateRange.startDate ||
    searchQuery.trim()
  );

  return (
    <div className="space-y-4">
      {/* Thanh công cụ lọc & tìm kiếm */}
      <div className="bg-white dark:bg-[#0f1a26] p-4 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs space-y-3 transition-colors">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Ô tìm kiếm từ khóa */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Tìm theo tiêu đề, đường dẫn hoặc tác giả..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2 text-sm bg-gray-50 dark:bg-[#080e15] border border-gray-200 dark:border-[#1c2a3a] rounded-lg text-[#0f2942] dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0f2942] dark:focus:border-[#c29b38] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 p-0.5 rounded transition-colors"
                title="Xóa từ khóa"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Cụm bộ lọc: Chuyên mục (Chọn nhiều) + Trạng thái + Tùy chỉnh Ngày tháng */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* 1. Bộ lọc Chuyên mục (Multi-select UI) */}
            <CategoryMultiSelect
              categories={categories}
              selectedSlugs={selectedCategorySlugs}
              onChange={handleCategoriesChange}
            />

            {/* 2. Bộ lọc Trạng thái (Text thuần, chuẩn shadcn Select) */}
            <Select
              value={selectedStatus}
              onValueChange={(val: "all" | "published" | "draft") => setSelectedStatus(val)}
            >
              <SelectTrigger className="w-full sm:w-[160px] h-9">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trạng thái</SelectItem>
                <SelectItem value="published">Đã xuất bản</SelectItem>
                <SelectItem value="draft">Bản nháp</SelectItem>
              </SelectContent>
            </Select>

            {/* 3. Bộ lọc Ngày tháng tùy chỉnh (DateRangePicker) */}
            <div className="w-full sm:w-auto">
              <DateRangePicker
                value={dateRange}
                onChange={setDateRange}
                placeholder="Tùy chỉnh ngày tạo..."
              />
            </div>
          </div>
        </div>

        {/* Thanh chỉ báo lọc chủ động (Active Filters) */}
        {hasActiveFilter && (
          <div className="pt-2 border-t border-gray-100 dark:border-[#1c2a3a] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-gray-500 dark:text-slate-400 font-medium">Đang lọc:</span>

              {/* Tags các chuyên mục đang chọn */}
              {selectedCategorySlugs.map((slug) => {
                const cat = categories.find((c) => c.slug === slug);
                return (
                  <span
                    key={slug}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f0f5fa] dark:bg-[#c29b38]/15 border border-[#0f2942]/20 dark:border-[#c29b38]/40 text-[#0f2942] dark:text-[#f4d48b] font-semibold"
                  >
                    <Tag className="w-3 h-3" />
                    {cat ? cat.name : slug}
                    <button
                      type="button"
                      onClick={() => handleRemoveCategory(slug)}
                      className="hover:text-red-500 transition-colors ml-0.5"
                      title="Bỏ chuyên mục này"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                );
              })}

              {/* Tag Trạng thái */}
              {selectedStatus !== "all" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold">
                  {selectedStatus === "published" ? "Đã xuất bản" : "Bản nháp"}
                  <button
                    type="button"
                    onClick={() => setSelectedStatus("all")}
                    className="hover:text-red-500 transition-colors ml-0.5"
                    title="Bỏ lọc trạng thái"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {/* Tag Khoảng ngày tạo tùy chỉnh */}
              {dateRange.startDate && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold">
                  <CalendarIcon className="w-3 h-3" />
                  {dateRange.endDate && dateRange.endDate !== dateRange.startDate
                    ? `${formatDate(dateRange.startDate)} - ${formatDate(dateRange.endDate)}`
                    : formatDate(dateRange.startDate)}
                  <button
                    type="button"
                    onClick={() => setDateRange({ startDate: "", endDate: "" })}
                    className="hover:text-red-500 transition-colors ml-0.5"
                    title="Bỏ lọc ngày tháng"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {/* Tag Từ khóa tìm kiếm */}
              {searchQuery.trim() && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold">
                  Từ khóa: &quot;{searchQuery}&quot;
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="hover:text-red-500 transition-colors ml-0.5"
                    title="Xóa từ khóa"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              <span className="text-gray-400 dark:text-slate-500">
                (Tìm thấy <strong>{filteredPosts.length}</strong> / {initialPosts.length} bài)
              </span>
            </div>

            {/* Nút Xóa tất cả bộ lọc */}
            <button
              type="button"
              onClick={handleClearAllFilters}
              className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Xóa tất cả bộ lọc
            </button>
          </div>
        )}
      </div>

      {/* Bảng danh sách bài viết */}
      <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-xs border border-gray-200 dark:border-[#1c2a3a] overflow-hidden transition-colors">
        {filteredPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-[#1c2a3a] flex items-center justify-center mb-3">
              <FileText className="w-6 h-6 text-gray-400 dark:text-slate-500" />
            </div>
            <h3 className="font-serif text-base font-semibold text-[#0f2942] dark:text-slate-100">
              {hasActiveFilter ? "Không tìm thấy bài viết nào phù hợp" : "Chưa có bài viết nào"}
            </h3>
            <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm mt-1 mb-4">
              {hasActiveFilter
                ? "Hãy thử điều chỉnh chuyên mục, khoảng ngày tạo hoặc bấm nút bên dưới để xóa các điều kiện lọc."
                : "Bắt đầu tạo bài viết pháp lý đầu tiên để xuất bản lên trang blog độc giả."}
            </p>
            {hasActiveFilter ? (
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="inline-flex items-center gap-2 bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] px-4 py-2 rounded-lg font-semibold text-sm transition-all shadow-xs cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Xóa tất cả bộ lọc
              </button>
            ) : (
              <Link
                href="/dashboard/posts/new"
                className="inline-flex items-center gap-2 bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] px-4 py-2 rounded-lg font-semibold text-sm transition-all shadow-xs"
              >
                Soạn bài viết đầu tiên
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* 1. GIAO DIỆN THẺ (MOBILE CARD VIEW - Chỉ hiển thị trên mobile < md) */}
            <div className="block md:hidden divide-y divide-gray-100 dark:divide-[#1c2a3a]">
              {filteredPosts.map((post) => (
                <div
                  key={post.id}
                  className="p-4 hover:bg-gray-50/50 dark:hover:bg-[#1c2a3a]/40 transition-colors space-y-3"
                >
                  <div className="flex items-start gap-3">
                    {/* Ảnh bài viết */}
                    {post.coverImage ? (
                      <img
                        src={post.coverImage}
                        alt=""
                        className="w-16 h-16 rounded-xl object-cover border border-gray-200 dark:border-[#1c2a3a] shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-gray-100 dark:bg-[#1c2a3a] border border-gray-200 dark:border-[#1c2a3a] flex items-center justify-center shrink-0 text-gray-400">
                        <ImageIcon className="w-6 h-6" />
                      </div>
                    )}

                    {/* Tiêu đề & Slug */}
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/dashboard/posts/${post.id}/edit`}
                        className="font-serif font-bold text-sm text-[#0f2942] dark:text-slate-100 hover:text-[#b45309] dark:hover:text-[#f4d48b] transition-colors line-clamp-2"
                        title={post.title}
                      >
                        {post.title}
                      </Link>
                      <span className="text-[11px] text-gray-400 dark:text-slate-500 block truncate mt-0.5">
                        /blog/{post.slug}
                      </span>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-400 dark:text-slate-500">
                        <span>{new Date(post.createdAt).toLocaleDateString("vi-VN")}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {post.viewCount}
                        </span>
                        {isSuperAdmin && post.author?.name && (
                          <>
                            <span>•</span>
                            <span className="truncate max-w-[100px]">{post.author.name}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Chuyên mục & Trạng thái */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-gray-50 dark:border-gray-800/60">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {/* Trạng thái xuất bản */}
                      {post.published ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          Đã xuất bản
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                          Bản nháp
                        </span>
                      )}

                      {/* Chuyên mục */}
                      {post.categories.slice(0, 2).map((c) => (
                        <span
                          key={c.id}
                          className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#f0f5fa] dark:bg-[#c29b38]/15 text-[#0f2942] dark:text-[#f4d48b] border border-[#0f2942]/15 dark:border-[#c29b38]/30"
                        >
                          {c.name}
                        </span>
                      ))}
                      {post.categories.length > 2 && (
                        <span className="text-[10px] text-gray-400">
                          +{post.categories.length - 2}
                        </span>
                      )}
                    </div>

                    {/* Thao tác nút bấm trực tiếp */}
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
                  </div>
                </div>
              ))}
            </div>

            {/* 2. GIAO DIỆN BẢNG TRUYỀN THỐNG (DESKTOP VIEW - Hiển thị từ màn hình md trở lên) */}
            <div className="hidden md:block overflow-x-auto">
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
                  {filteredPosts.map((post) => (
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
                              title={post.title}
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
                          <div className="flex flex-wrap gap-1">
                            {post.categories.map((c) => {
                              const isCategorySelected = selectedCategorySlugs.includes(c.slug);
                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => {
                                    if (isCategorySelected) {
                                      handleRemoveCategory(c.slug);
                                    } else {
                                      handleCategoriesChange([...selectedCategorySlugs, c.slug]);
                                    }
                                  }}
                                  title={isCategorySelected ? `Bỏ lọc chuyên mục ${c.name}` : `Thêm lọc theo chuyên mục ${c.name}`}
                                  className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border transition-all cursor-pointer ${
                                    isCategorySelected
                                      ? "bg-[#0f2942] text-white border-[#0f2942] dark:bg-[#c29b38] dark:text-[#080e15] dark:border-[#c29b38]"
                                      : "bg-[#f0f5fa] dark:bg-[#c29b38]/15 text-[#0f2942] dark:text-[#f4d48b] border-[#0f2942]/15 dark:border-[#c29b38]/30 hover:border-[#0f2942]/40 dark:hover:border-[#c29b38]/60"
                                  }`}
                                >
                                  {c.name}
                                </button>
                              );
                            })}
                          </div>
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
          </>
        )}
      </div>
    </div>
  );
}
