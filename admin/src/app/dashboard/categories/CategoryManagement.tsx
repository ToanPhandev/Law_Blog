"use client";

import { useState, useTransition } from "react";
import { CategoryWithStats, createCategoryAction, updateCategoryAction, deleteCategoryAction } from "@/app/actions/category";
import { toast } from "sonner";
import { FolderTree, Plus, Search, Edit2, Trash2, Shield, Eye, FileText, Check, X, AlertTriangle, Loader2 } from "lucide-react";

interface CategoryManagementProps {
  initialCategories: CategoryWithStats[];
  userRole?: string;
}

export function CategoryManagement({ initialCategories, userRole }: CategoryManagementProps) {
  const [categories, setCategories] = useState<CategoryWithStats[]>(initialCategories);
  const [searchQuery, setSearchQuery] = useState("");
  const [newCatName, setNewCatName] = useState("");
  const [newCatNameEn, setNewCatNameEn] = useState("");
  const [isPending, startTransition] = useTransition();

  // State cho việc sửa tên inline
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingNameEn, setEditingNameEn] = useState("");

  // State cho modal xóa an toàn
  const [deletingCategory, setDeletingCategory] = useState<CategoryWithStats | null>(null);

  // Lọc theo tìm kiếm
  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.nameEn && c.nameEn.toLowerCase().includes(searchQuery.toLowerCase())) ||
    c.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Xử lý tạo mới
  const handleCreate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) {
      toast.info("Vui lòng nhập tên chuyên mục.");
      return;
    }

    startTransition(async () => {
      const res = await createCategoryAction(trimmed, newCatNameEn.trim() || undefined);
      if (res.error) {
        toast.error(res.error);
      } else if (res.category) {
        toast.success(`Đã tạo chuyên mục "${trimmed}" thành công!`);
        setNewCatName("");
        setNewCatNameEn("");
        // Cập nhật state danh sách ngay lập tức
        setCategories((prev) => [
          ...prev,
          {
            id: res.category.id,
            name: res.category.name,
            nameEn: res.category.nameEn,
            slug: res.category.slug,
            postCount: 0,
            publishedPostCount: 0,
            totalViews: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
            isSystem: res.category.slug === "chuyen-muc-khac",
          },
        ].sort((a, b) => a.name.localeCompare(b.name, "vi")));
      }
    });
  };

  // Bắt đầu sửa tên
  const handleStartEdit = (cat: CategoryWithStats) => {
    if (cat.isSystem) {
      toast.info("Chuyên mục mặc định của hệ thống không thể sửa tên.");
      return;
    }
    setEditingId(cat.id);
    setEditingName(cat.name);
    setEditingNameEn(cat.nameEn || "");
  };

  // Hủy sửa tên
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName("");
    setEditingNameEn("");
  };

  // Lưu sửa tên
  const handleSaveEdit = (id: string) => {
    const trimmed = editingName.trim();
    if (!trimmed) {
      toast.info("Tên chuyên mục không được để trống.");
      return;
    }

    startTransition(async () => {
      const res = await updateCategoryAction(id, trimmed, editingNameEn.trim() || null);
      if (res.error) {
        toast.error(res.error);
      } else if (res.category) {
        toast.success("Cập nhật chuyên mục thành công!");
        setCategories((prev) =>
          prev.map((c) =>
            c.id === id
              ? {
                  ...c,
                  name: res.category.name,
                  nameEn: res.category.nameEn,
                  slug: res.category.slug,
                }
              : c
          )
        );
        setEditingId(null);
        setEditingName("");
        setEditingNameEn("");
      }
    });
  };

  // Xác nhận xóa an toàn
  const handleConfirmDelete = () => {
    if (!deletingCategory) return;

    startTransition(async () => {
      const res = await deleteCategoryAction(deletingCategory.id);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success(`Đã xóa chuyên mục "${deletingCategory.name}" an toàn!`);
        // Cập nhật state danh sách
        setCategories((prev) => {
          const removed = prev.filter((c) => c.id !== deletingCategory.id);
          // Nếu có bài viết được di dời vào "Chuyên mục khác", cập nhật số lượng
          const hasFallback = removed.some((c) => c.slug === "chuyen-muc-khac");
          if (!hasFallback) {
            // Thêm "Chuyên mục khác" vào bảng nếu vừa được tự tạo
            removed.push({
              id: "fallback-id",
              name: "Chuyên mục khác",
              slug: "chuyen-muc-khac",
              postCount: deletingCategory.postCount,
              publishedPostCount: deletingCategory.publishedPostCount,
              totalViews: deletingCategory.totalViews,
              createdAt: new Date(),
              updatedAt: new Date(),
              isSystem: true,
            });
          }
          return removed;
        });
        setDeletingCategory(null);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Khối Thêm chuyên mục mới & Tìm kiếm */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Form Thêm nhanh */}
        <form
          onSubmit={handleCreate}
          className="md:col-span-8 bg-white dark:bg-[#0f1a26] p-4 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 transition-colors"
        >
          <div className="flex-1 flex flex-col sm:flex-row items-center gap-2 min-w-0">
            <div className="w-full flex-1 flex items-center gap-1.5 min-w-0">
              <FolderTree className="w-4 h-4 text-[#0f2942] dark:text-[#c29b38] shrink-0 ml-1 transition-colors" />
              <input
                type="text"
                placeholder="Tên Tiếng Việt (VD: Luật Đất Đai)..."
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                disabled={isPending}
                className="w-full text-xs sm:text-sm bg-transparent border-none outline-none focus:ring-0 text-[#0f2942] dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500"
              />
            </div>
            <div className="w-full sm:w-48 flex items-center gap-1.5 border-t sm:border-t-0 sm:border-l border-gray-100 dark:border-gray-800 pt-2 sm:pt-0 sm:pl-2">
              <span className="text-xs">🇬🇧</span>
              <input
                type="text"
                placeholder="Tên English (tùy chọn)..."
                value={newCatNameEn}
                onChange={(e) => setNewCatNameEn(e.target.value)}
                disabled={isPending}
                className="w-full text-xs sm:text-sm bg-transparent border-none outline-none focus:ring-0 text-[#0f2942] dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isPending || !newCatName.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] text-xs font-semibold rounded-lg transition-all shadow-xs disabled:opacity-50 shrink-0 cursor-pointer"
          >
            {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            Thêm
          </button>
        </form>

        {/* Thanh Tìm kiếm */}
        <div className="md:col-span-4 bg-white dark:bg-[#0f1a26] p-4 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs flex items-center gap-2.5 transition-colors">
          <Search className="w-4 h-4 text-gray-400 dark:text-slate-500 shrink-0" />
          <input
            type="text"
            placeholder="Tìm theo tên hoặc slug..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-sm bg-transparent border-none outline-none focus:ring-0 text-[#0f2942] dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="p-1 hover:bg-gray-100 dark:hover:bg-[#1c2a3a] rounded text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Bảng & Thẻ Danh sách Chuyên mục */}
      <div className="bg-white dark:bg-[#0f1a26] rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs overflow-hidden transition-colors">
        {filteredCategories.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-400 dark:text-slate-500">
            {searchQuery ? "Không tìm thấy chuyên mục nào phù hợp." : "Chưa có chuyên mục nào trong hệ thống."}
          </div>
        ) : (
          <>
            {/* 1. GIAO DIỆN THẺ DI ĐỘNG (MOBILE CARD VIEW - Chỉ hiển thị trên mobile < md) */}
            <div className="block md:hidden divide-y divide-gray-100 dark:divide-gray-800/80">
              {filteredCategories.map((cat) => {
                const isEditing = editingId === cat.id;

                return (
                  <div key={cat.id} className="p-4 space-y-3 hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    {isEditing ? (
                      <div className="space-y-2.5 bg-[#f0f5fa]/60 dark:bg-[#1c2a3a]/40 p-3 rounded-xl border border-[#c29b38]/40">
                        <span className="text-xs font-semibold text-[#0f2942] dark:text-[#f4d48b]">
                          Chỉnh sửa tên chuyên mục:
                        </span>
                        <div>
                          <label className="text-[11px] text-gray-500 dark:text-slate-400 block mb-1">Tên Tiếng Việt:</label>
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            placeholder="Tên tiếng Việt..."
                            className="w-full px-3 py-1.5 text-xs bg-white dark:bg-[#080e15] border border-gray-300 dark:border-[#1c2a3a] rounded-lg focus:outline-none focus:border-[#c29b38] text-[#0f2942] dark:text-slate-100"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-gray-500 dark:text-slate-400 block mb-1">Tên English (tùy chọn):</label>
                          <input
                            type="text"
                            value={editingNameEn}
                            onChange={(e) => setEditingNameEn(e.target.value)}
                            placeholder="English name..."
                            className="w-full px-3 py-1.5 text-xs bg-white dark:bg-[#080e15] border border-gray-300 dark:border-[#1c2a3a] rounded-lg focus:outline-none focus:border-[#c29b38] text-[#0f2942] dark:text-slate-100"
                          />
                        </div>
                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#1c2a3a] text-xs font-medium text-gray-600 dark:text-slate-300"
                          >
                            Hủy
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(cat.id)}
                            disabled={isPending}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:text-[#080e15] text-xs font-semibold shadow-xs"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Lưu thay đổi
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="font-semibold text-sm text-[#0f2942] dark:text-slate-100">
                                {cat.name}
                              </h4>
                              {cat.isSystem && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#fdf4df] dark:bg-[#c29b38]/15 text-[#85631e] dark:text-[#f4d48b] border border-[#c29b38]/30">
                                  <Shield className="w-2.5 h-2.5" /> Mặc định
                                </span>
                              )}
                            </div>
                            {cat.nameEn && (
                              <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium mt-0.5">
                                🇬🇧 {cat.nameEn}
                              </p>
                            )}
                            <p className="font-mono text-[11px] text-gray-400 dark:text-slate-500 truncate mt-0.5">
                              /categories/{cat.slug}
                            </p>
                          </div>

                          {/* Cụm nút Thao tác Sửa / Xóa */}
                          <div className="flex items-center gap-1 shrink-0">
                            {!cat.isSystem && (
                              <button
                                type="button"
                                onClick={() => handleStartEdit(cat)}
                                disabled={isPending}
                                className="p-2 rounded-lg bg-gray-100 dark:bg-[#1c2a3a] text-gray-600 dark:text-[#f4d48b] hover:bg-gray-200 transition-colors"
                                title="Đổi tên chuyên mục"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {!cat.isSystem && (
                              <button
                                type="button"
                                onClick={() => setDeletingCategory(cat)}
                                disabled={isPending}
                                className="p-2 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors"
                                title="Xóa chuyên mục"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Thống kê bài viết & lượt xem */}
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-slate-400 pt-2 border-t border-gray-50 dark:border-gray-800/60">
                          <span className="flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5 text-[#c29b38]" />
                            <strong>{cat.postCount}</strong> bài viết
                            <span className="text-gray-400">({cat.publishedPostCount} xuất bản)</span>
                          </span>
                          <span className="flex items-center gap-1 font-semibold text-[#0f2942] dark:text-[#f4d48b]">
                            <Eye className="w-3.5 h-3.5 text-gray-400" />
                            {cat.totalViews.toLocaleString("vi-VN")}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 2. GIAO DIỆN BẢNG DESKTOP (Hiển thị từ màn hình md trở lên) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600 dark:text-slate-300">
                <thead className="bg-[#f8fafc] dark:bg-[#080e15]/60 border-b border-gray-200 dark:border-[#1c2a3a] text-xs uppercase font-semibold text-gray-500 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3.5">Tên chuyên mục</th>
                    <th className="px-6 py-3.5">Tên Tiếng Anh (English)</th>
                    <th className="px-6 py-3.5">Đường dẫn tĩnh (Slug)</th>
                    <th className="px-6 py-3.5 text-center">Số bài viết</th>
                    <th className="px-6 py-3.5 text-right">Lượt xem</th>
                    <th className="px-6 py-3.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800/80">
                  {filteredCategories.map((cat) => {
                    const isEditing = editingId === cat.id;

                    return (
                      <tr
                        key={cat.id}
                        className="hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        {/* Tên Tiếng Việt */}
                        <td className="px-6 py-4">
                          {isEditing ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={editingName}
                                onChange={(e) => setEditingName(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") handleSaveEdit(cat.id);
                                  if (e.key === "Escape") handleCancelEdit();
                                }}
                                autoFocus
                                placeholder="Tên tiếng Việt..."
                                className="px-2.5 py-1 text-sm bg-white dark:bg-[#080e15] border border-[#c29b38] rounded focus:outline-none text-[#0f2942] dark:text-slate-100 min-w-[160px]"
                              />
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-[#0f2942] dark:text-slate-100">
                                {cat.name}
                              </span>
                              {cat.isSystem && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#fdf4df] dark:bg-[#c29b38]/15 text-[#85631e] dark:text-[#f4d48b] border border-[#c29b38]/30">
                                  <Shield className="w-3 h-3" /> Mặc định
                                </span>
                              )}
                            </div>
                          )}
                        </td>

                        {/* Tên Tiếng Anh */}
                        <td className="px-6 py-4">
                          {isEditing ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={editingNameEn}
                                onChange={(e) => setEditingNameEn(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") handleSaveEdit(cat.id);
                                  if (e.key === "Escape") handleCancelEdit();
                                }}
                                placeholder="English name..."
                                className="px-2.5 py-1 text-sm bg-white dark:bg-[#080e15] border border-[#c29b38] rounded focus:outline-none text-[#0f2942] dark:text-slate-100 min-w-[160px]"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(cat.id)}
                                disabled={isPending}
                                className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded transition-colors"
                                title="Lưu thay đổi"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="p-1.5 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-200 rounded transition-colors"
                                title="Hủy"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-600 dark:text-slate-300">
                              {cat.nameEn ? (
                                <span className="font-medium text-emerald-700 dark:text-emerald-400">
                                  {cat.nameEn}
                                </span>
                              ) : (
                                <span className="text-gray-400 dark:text-slate-500 italic">
                                  Chưa thiết lập
                                </span>
                              )}
                            </span>
                          )}
                        </td>

                        {/* Slug */}
                        <td className="px-6 py-4 font-mono text-xs text-gray-400 dark:text-slate-400">
                          /categories/{cat.slug}
                        </td>

                        {/* Số bài viết */}
                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300">
                            <FileText className="w-3 h-3 text-[#c29b38]" />
                            {cat.postCount}
                            <span className="text-[10px] text-gray-400 font-normal">
                              ({cat.publishedPostCount} xuất bản)
                            </span>
                          </span>
                        </td>

                        {/* Lượt xem */}
                        <td className="px-6 py-4 text-right">
                          <span className="font-serif font-bold text-[#0f2942] dark:text-[#f4d48b]">
                            {cat.totalViews.toLocaleString("vi-VN")}
                          </span>
                        </td>

                        {/* Thao tác */}
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            {!cat.isSystem && (
                              <button
                                type="button"
                                onClick={() => handleStartEdit(cat)}
                                disabled={isPending}
                                className="p-1.5 hover:bg-gray-100 dark:hover:bg-[#1c2a3a] rounded-lg text-gray-500 hover:text-[#0f2942] dark:hover:text-[#f4d48b] transition-colors cursor-pointer"
                                title="Đổi tên chuyên mục"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                            )}

                            {cat.isSystem ? (
                              <span
                                className="p-1.5 text-gray-300 dark:text-slate-700 cursor-not-allowed"
                                title="Chuyên mục hệ thống được bảo vệ"
                              >
                                <Trash2 className="w-4 h-4" />
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setDeletingCategory(cat)}
                                disabled={isPending}
                                className="p-1.5 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                                title="Xóa an toàn chuyên mục"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Modal Xác nhận Xóa An toàn */}
      {deletingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#0f1a26] border border-gray-200 dark:border-[#1c2a3a] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl text-red-600 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-[#0f2942] dark:text-slate-100">
                  Xác nhận xóa chuyên mục
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                  Hành động này sẽ xóa vĩnh viễn phân loại này khỏi cơ sở dữ liệu.
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-[#f0f5fa] dark:bg-[#c29b38]/10 border border-[#0f2942]/20 dark:border-[#c29b38]/30 rounded-xl text-xs text-[#0f2942] dark:text-[#f4d48b] space-y-2 transition-colors">
              <p className="font-semibold">
                 Cơ chế Xóa An Toàn (Safe Delete):
              </p>
              <p>
                Chuyên mục <strong>&ldquo;{deletingCategory.name}&rdquo;</strong> hiện đang có{" "}
                <strong>{deletingCategory.postCount}</strong> bài viết.
              </p>
              <ul className="list-disc pl-4 space-y-1">
                <li>Bài viết <strong>chỉ thuộc duy nhất</strong> chuyên mục này sẽ được tự động chuyển về <strong>&ldquo;Chuyên mục khác&rdquo;</strong> (không làm mất bài).</li>
                <li>Bài viết có <strong>nhiều chuyên mục</strong> sẽ giữ nguyên các chuyên mục còn lại.</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingCategory(null)}
                disabled={isPending}
                className="px-4 py-2 border border-gray-200 dark:border-[#1c2a3a] rounded-lg text-xs font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-[#1c2a3a] transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isPending}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs"
              >
                {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Xác nhận xóa an toàn
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
