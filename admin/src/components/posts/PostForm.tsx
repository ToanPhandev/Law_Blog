"use client";

import { useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import { TipTapEditor } from "@/components/editor/TipTapEditor";
import { generateSlug } from "@/lib/slug";
import { uploadImageToStorage, deleteImageFromStorage } from "@/lib/storage";
import { createPostAction, updatePostAction } from "@/app/actions/post";
import { toast } from "sonner";
import {
  RefreshCw,
  Upload,
  X,
  Sparkles,
  Search,
  BookOpen,
  Tag as TagIcon,
  FolderTree,
  FileCheck,
  Save,
  Send,
  Loader2,
  ArrowLeft,
  Eye,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface PostFormProps {
  initialData?: {
    id?: string;
    title: string;
    slug: string;
    excerpt?: string | null;
    content: string;
    coverImage?: string | null;
    published: boolean;
    seoTitle?: string | null;
    seoDescription?: string | null;
    categories?: { name: string }[];
    tags?: { name: string }[];
    legalDocs?: { id: string; title: string }[];
  };
  taxonomies: {
    categories: { id: string; name: string }[];
    tags: { id: string; name: string }[];
    legalDocs: { id: string; title: string; documentNo: string | null }[];
  };
}

export function PostForm({ initialData, taxonomies }: PostFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Form State
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [isManualSlug, setIsManualSlug] = useState(!!initialData?.slug);
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || "");
  const [isCoverUploading, setIsCoverUploading] = useState(false);

  // SEO State
  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(initialData?.seoDescription || "");

  // Taxonomies State
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialData?.categories?.map((c) => c.name) || []
  );
  const [newCategoryInput, setNewCategoryInput] = useState("");

  const [selectedTags, setSelectedTags] = useState<string[]>(
    initialData?.tags?.map((t) => t.name) || []
  );
  const [newTagInput, setNewTagInput] = useState("");

  const [selectedLegalDocIds, setSelectedLegalDocIds] = useState<string[]>(
    initialData?.legalDocs?.map((d) => d.id) || []
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Tự động sinh slug khi thay đổi tiêu đề (nếu chưa gõ slug thủ công)
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isManualSlug) {
      setSlug(generateSlug(val));
    }
  };

  const handleRegenerateSlug = () => {
    const freshSlug = generateSlug(title);
    setSlug(freshSlug);
    setIsManualSlug(false);
    toast.info("Đã tái tạo đường dẫn chuẩn SEO từ tiêu đề.");
  };

  // Upload Ảnh bìa
  const handleCoverUpload = async (file: File) => {
    setIsCoverUploading(true);
    const toastId = toast.loading("Đang tải ảnh bìa lên...");
    try {
      const result = await uploadImageToStorage(file);
      if (result.success && result.url) {
        setCoverImage(result.url);
        toast.success("Tải ảnh bìa thành công!", { id: toastId });
      } else {
        toast.error(result.error || "Không thể tải ảnh bìa.", { id: toastId });
      }
    } catch {
      toast.error("Lỗi khi tải ảnh bìa.", { id: toastId });
    } finally {
      setIsCoverUploading(false);
    }
  };

  const handleRemoveCover = async () => {
    if (coverImage) {
      deleteImageFromStorage(coverImage);
      setCoverImage("");
      toast.info("Đã gỡ ảnh bìa.");
    }
  };

  // Thêm Chuyên mục
  const handleAddCategory = (catName: string) => {
    const trimmed = catName.trim();
    if (!trimmed) {
      toast.info("Vui lòng nhập tên chuyên mục trước khi thêm.");
      return;
    }
    if (selectedCategories.includes(trimmed)) {
      toast.info(`Chuyên mục "${trimmed}" đã được chọn.`);
      return;
    }
    setSelectedCategories([...selectedCategories, trimmed]);
    setNewCategoryInput("");
  };

  const handleRemoveCategory = (name: string) => {
    setSelectedCategories(selectedCategories.filter((c) => c !== name));
  };

  // Thêm Thẻ Tag
  const handleAddTag = (tagName: string) => {
    const trimmed = tagName.trim();
    if (!trimmed) {
      toast.info("Vui lòng nhập tên thẻ tag trước khi thêm.");
      return;
    }
    if (selectedTags.includes(trimmed)) {
      toast.info(`Thẻ "${trimmed}" đã được chọn.`);
      return;
    }
    setSelectedTags([...selectedTags, trimmed]);
    setNewTagInput("");
  };

  const handleRemoveTag = (name: string) => {
    setSelectedTags(selectedTags.filter((t) => t !== name));
  };

  // Toggle Văn bản luật
  const toggleLegalDoc = (id: string) => {
    if (selectedLegalDocIds.includes(id)) {
      setSelectedLegalDocIds(selectedLegalDocIds.filter((docId) => docId !== id));
    } else {
      setSelectedLegalDocIds([...selectedLegalDocIds, id]);
    }
  };

  // Lưu hoặc Xuất bản bài viết
  const handleSave = (publish: boolean) => {
    if (!title.trim()) {
      toast.error("Vui lòng nhập tiêu đề bài viết.");
      return;
    }

    if (!content.trim() || content === "<p></p>") {
      toast.error("Vui lòng nhập nội dung bài viết.");
      return;
    }

    startTransition(async () => {
      const payload = {
        title,
        slug,
        excerpt,
        content,
        coverImage,
        published: publish,
        seoTitle: seoTitle || title,
        seoDescription: seoDescription || excerpt,
        categoryNames: selectedCategories,
        tagNames: selectedTags,
        legalDocIds: selectedLegalDocIds,
      };

      if (initialData?.id) {
        // Chỉnh sửa bài viết cũ
        const res = await updatePostAction(initialData.id, payload);
        if (res.error) {
          toast.error(res.error);
        } else {
          toast.success(publish ? "Đã xuất bản bài viết thành công!" : "Đã cập nhật bản nháp!");
          router.push("/dashboard/posts");
        }
      } else {
        // Tạo bài viết mới
        const res = await createPostAction(payload);
        if (res.error) {
          toast.error(res.error);
        } else {
          toast.success(publish ? "Đã xuất bản bài viết mới!" : "Đã lưu bài viết vào bản nháp!");
          router.push("/dashboard/posts");
        }
      }
    });
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header Điều hướng & Thao tác (Đứng yên cố định ở đầu trang, không trôi) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#0f1a26] px-5 py-3.5 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs transition-colors">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/posts"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-500 hover:text-[#0f2942] dark:text-slate-400 dark:hover:text-[#f4d48b] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-serif text-xl font-bold text-[#0f2942] dark:text-slate-50 leading-none">
            {initialData?.id ? "Chỉnh sửa bài viết" : "Soạn bài viết mới"}
          </h1>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSave(false)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gray-300 dark:border-[#1c2a3a] bg-white dark:bg-[#1c2a3a] hover:bg-gray-50 dark:hover:bg-[#25374d] text-[#0f2942] dark:text-[#f4d48b] text-sm font-semibold transition-all shadow-xs disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Lưu bản nháp
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSave(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] text-sm font-semibold transition-all shadow-xs disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Xuất bản ngay
          </button>
        </div>
      </div>

      {/* Bố cục 2 Cột: Nội dung (70%) & Sidebar Cài đặt (30%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CỘT NỘI DUNG CHÍNH (8 / 12 ~ 67%) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card Tiêu đề & Slug */}
          <div className="bg-white dark:bg-[#0f1a26] p-6 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs space-y-4 transition-colors">
            <div>
              <input
                type="text"
                placeholder="Nhập tiêu đề bài viết pháp lý tại đây..."
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full text-2xl sm:text-3xl font-bold font-serif text-[#0f2942] dark:text-slate-50 placeholder:text-gray-400 dark:placeholder:text-slate-500 border-none outline-none focus:ring-0 bg-transparent p-0"
              />
            </div>

            {/* Đường dẫn tĩnh (Slug) */}
            <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-[#1c2a3a] text-xs text-gray-500 dark:text-slate-400">
              <span className="font-semibold text-gray-700 dark:text-slate-300">Đường dẫn:</span>
              <span className="text-gray-400">/blog/</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setIsManualSlug(true);
                }}
                placeholder="duong-dan-bai-viet"
                className="flex-1 px-2.5 py-1.5 bg-gray-50 dark:bg-[#080e15]/60 border border-gray-200 dark:border-[#1c2a3a] rounded text-xs font-mono text-gray-800 dark:text-slate-200 focus:outline-none focus:border-[#c29b38]"
              />
              <button
                type="button"
                onClick={handleRegenerateSlug}
                title="Tái tạo lại slug từ tiêu đề"
                className="p-1.5 hover:bg-gray-100 dark:hover:bg-[#1c2a3a] rounded text-gray-500 hover:text-gray-800 dark:hover:text-[#f4d48b] transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Khung Soạn thảo TipTap */}
          <div>
            <TipTapEditor content={content} onChange={setContent} />
          </div>
        </div>

        {/* CỘT SIDEBAR CÀI ĐẶT (4 / 12 ~ 33%) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card 1: Ảnh bìa (Cover Image) */}
          <div className="bg-white dark:bg-[#0f1a26] p-5 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs space-y-3 transition-colors">
            <h3 className="text-sm font-semibold text-[#0f2942] dark:text-slate-100 flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#0f2942] dark:text-[#f4d48b]" />
              Ảnh bìa bài viết
            </h3>

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleCoverUpload(file);
              }}
            />

            {coverImage ? (
              <div className="relative group rounded-lg overflow-hidden border border-gray-200 dark:border-[#1c2a3a]">
                <img
                  src={coverImage}
                  alt="Ảnh bìa"
                  className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] text-xs font-semibold rounded-md shadow-xs transition-colors"
                  >
                    Đổi ảnh
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveCover}
                    className="p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-md shadow"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 dark:border-[#1c2a3a] hover:border-[#c29b38] dark:hover:border-[#c29b38] rounded-lg p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-gray-50/50 dark:bg-[#080e15]/40"
              >
                {isCoverUploading ? (
                  <Loader2 className="w-8 h-8 text-[#0f2942] dark:text-[#f4d48b] animate-spin mb-2" />
                ) : (
                  <Upload className="w-8 h-8 text-gray-400 dark:text-slate-500 mb-2" />
                )}
                <p className="text-xs font-medium text-gray-700 dark:text-slate-300">
                  {isCoverUploading ? "Đang tải ảnh..." : "Bấm để chọn hoặc kéo thả ảnh bìa"}
                </p>
                <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-1">PNG, JPG, WebP tối đa 50MB</p>
              </div>
            )}
          </div>

          {/* Card 2: Đoạn tóm tắt (Excerpt) */}
          <div className="bg-white dark:bg-[#0f1a26] p-5 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs space-y-2 transition-colors">
            <h3 className="text-sm font-semibold text-[#0f2942] dark:text-slate-100">
              Đoạn tóm tắt ngắn (Excerpt)
            </h3>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Hiển thị trên thẻ bài viết ngoài trang chủ và làm mô tả bài viết.
            </p>
            <textarea
              rows={3}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Tóm tắt nội dung chính trong 2-3 câu..."
              className="w-full text-xs p-3 rounded-lg border border-gray-200 dark:border-[#1c2a3a] bg-gray-50/50 dark:bg-[#080e15]/60 focus:outline-none focus:border-[#c29b38] text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 resize-none"
            />
          </div>

          {/* Card 3: Chuyên mục & Thẻ Tag */}
          <div className="bg-white dark:bg-[#0f1a26] p-5 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs space-y-4 transition-colors">
            {/* Chuyên mục */}
            <div>
              <label className="text-sm font-semibold text-[#0f2942] dark:text-slate-100 flex items-center gap-1.5 mb-2">
                <FolderTree className="w-4 h-4 text-[#0f2942] dark:text-[#f4d48b]" />
                Chuyên mục bài viết
              </label>

              {/* Danh sách chuyên mục đã chọn */}
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {selectedCategories.length === 0 ? (
                  <span className="text-xs text-gray-400 dark:text-slate-500 italic">Chưa chọn chuyên mục nào</span>
                ) : (
                  selectedCategories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-[#fdf4df] dark:bg-[#c29b38]/15 text-[#85631e] dark:text-[#f4d48b] border border-[#c29b38]/30 dark:border-[#c29b38]/40 max-w-full"
                    >
                      <span className="truncate">{cat}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCategory(cat)}
                        className="hover:text-red-600 dark:hover:text-red-400 shrink-0 ml-0.5 transition-colors"
                        title="Xoá chuyên mục"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>

              {/* Khung nhập và nút Thêm chuyên mục (chống bẹp dúm / tràn viền trên mọi kích thước màn hình) */}
              <div className="flex items-center gap-1.5 w-full">
                <input
                  type="text"
                  placeholder="Thêm hoặc chọn chuyên mục..."
                  value={newCategoryInput}
                  onChange={(e) => setNewCategoryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCategory(newCategoryInput);
                    }
                  }}
                  className="flex-1 min-w-0 text-xs px-2.5 py-2 rounded-lg border border-gray-200 dark:border-[#1c2a3a] bg-gray-50/50 dark:bg-[#080e15]/60 focus:outline-none focus:border-[#c29b38] text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => handleAddCategory(newCategoryInput)}
                  className="shrink-0 whitespace-nowrap px-3.5 py-2 bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] font-semibold text-xs rounded-lg transition-colors shadow-xs"
                >
                  Thêm
                </button>
              </div>

              {/* Gợi ý danh mục có sẵn */}
              {taxonomies.categories.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {taxonomies.categories
                    .filter((c) => !selectedCategories.includes(c.name))
                    .slice(0, 6)
                    .map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleAddCategory(c.name)}
                        className="text-[11px] px-2 py-0.5 bg-gray-100 dark:bg-[#1c2a3a] hover:bg-[#fdf4df] dark:hover:bg-[#c29b38]/20 text-gray-600 dark:text-slate-300 hover:text-[#85631e] dark:hover:text-[#f4d48b] rounded transition-colors"
                      >
                        + {c.name}
                      </button>
                    ))}
                </div>
              )}
            </div>

            {/* Thẻ Tag */}
            <div className="pt-3 border-t border-gray-100 dark:border-[#1c2a3a]">
              <label className="text-sm font-semibold text-[#0f2942] dark:text-slate-100 flex items-center gap-1.5 mb-2">
                <TagIcon className="w-4 h-4 text-[#0f2942] dark:text-[#f4d48b]" />
                Thẻ bài viết (Tags)
              </label>

              {/* Danh sách thẻ đã chọn */}
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {selectedTags.length === 0 ? (
                  <span className="text-xs text-gray-400 dark:text-slate-500 italic">Chưa gắn thẻ nào</span>
                ) : (
                  selectedTags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 max-w-full"
                    >
                      <span className="truncate">#{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:text-red-600 dark:hover:text-red-400 shrink-0 ml-0.5 transition-colors"
                        title="Xoá thẻ tag"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>

              {/* Khung nhập và nút Thêm thẻ tag (chống bẹp dúm / tràn viền trên mọi kích thước màn hình) */}
              <div className="flex items-center gap-1.5 w-full">
                <input
                  type="text"
                  placeholder="Gõ tag và nhấn Enter..."
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTag(newTagInput);
                    }
                  }}
                  className="flex-1 min-w-0 text-xs px-2.5 py-2 rounded-lg border border-gray-200 dark:border-[#1c2a3a] bg-gray-50/50 dark:bg-[#080e15]/60 focus:outline-none focus:border-[#c29b38] text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => handleAddTag(newTagInput)}
                  className="shrink-0 whitespace-nowrap px-3.5 py-2 bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] font-semibold text-xs rounded-lg transition-colors shadow-xs"
                >
                  Thêm
                </button>
              </div>
            </div>
          </div>

          {/* Card 4: Văn bản pháp luật liên quan */}
          {taxonomies.legalDocs.length > 0 && (
            <div className="bg-white dark:bg-[#0f1a26] p-5 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs space-y-3 transition-colors">
              <h3 className="text-sm font-semibold text-[#0f2942] dark:text-slate-100 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#0f2942] dark:text-[#f4d48b]" />
                Văn bản pháp luật trích dẫn
              </h3>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {taxonomies.legalDocs.map((doc) => {
                  const isChecked = selectedLegalDocIds.includes(doc.id);
                  return (
                    <label
                      key={doc.id}
                      className="flex items-start gap-2 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1c2a3a]/60 cursor-pointer text-xs transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleLegalDoc(doc.id)}
                        className="mt-0.5 rounded border-gray-300 dark:border-[#1c2a3a] text-[#0f2942] focus:ring-[#c29b38]"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 dark:text-slate-200 line-clamp-1">
                          {doc.title}
                        </p>
                        {doc.documentNo && (
                          <span className="text-[11px] text-gray-400 dark:text-slate-500">Số: {doc.documentNo}</span>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Card 5: Tối ưu SEO & Xem trước Google Search */}
          <div className="bg-white dark:bg-[#0f1a26] p-5 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs space-y-4 transition-colors">
            <h3 className="text-sm font-semibold text-[#0f2942] dark:text-slate-100 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#c29b38]" />
              Tối ưu hóa SEO (Google)
            </h3>

            <div>
              <div className="flex justify-between items-center mb-1 text-xs">
                <label className="font-medium text-gray-700 dark:text-slate-300">Tiêu đề SEO</label>
                <span className={`text-[11px] ${seoTitle.length > 60 ? "text-amber-500 font-bold" : "text-gray-400"}`}>
                  {seoTitle.length}/60
                </span>
              </div>
              <input
                type="text"
                placeholder={title || "Tiêu đề xuất hiện trên Google..."}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-gray-200 dark:border-[#1c2a3a] bg-gray-50/50 dark:bg-[#080e15]/60 focus:outline-none focus:border-[#c29b38] text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1 text-xs">
                <label className="font-medium text-gray-700 dark:text-slate-300">Mô tả SEO</label>
                <span className={`text-[11px] ${seoDescription.length > 160 ? "text-amber-500 font-bold" : "text-gray-400"}`}>
                  {seoDescription.length}/160
                </span>
              </div>
              <textarea
                rows={3}
                placeholder={excerpt || "Đoạn trích tóm tắt hiển thị trên kết quả tìm kiếm..."}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-gray-200 dark:border-[#1c2a3a] bg-gray-50/50 dark:bg-[#080e15]/60 focus:outline-none focus:border-[#c29b38] text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 resize-none"
              />
            </div>

            {/* Khung mô phỏng Google Snippet Preview */}
            <div className="pt-3 border-t border-gray-100 dark:border-[#1c2a3a]">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-gray-400 dark:text-slate-500 mb-2 flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" /> Xem trước trên Google
              </p>
              <div className="bg-gray-50 dark:bg-[#080e15] p-3 rounded-lg border border-gray-200 dark:border-[#1c2a3a] space-y-1">
                <p className="text-[11px] text-gray-500 dark:text-slate-400 truncate">
                  https://lawblog.vn/blog/{slug || "tieu-de-bai-viet"}
                </p>
                <h4 className="text-sm font-semibold text-[#0f2942] dark:text-[#f4d48b] hover:underline line-clamp-1 cursor-pointer">
                  {seoTitle || title || "Tiêu đề bài viết pháp lý"}
                </h4>
                <p className="text-xs text-gray-600 dark:text-slate-400 line-clamp-2">
                  {seoDescription || excerpt || "Nội dung tóm tắt của bài viết sẽ được hiển thị tại đây để thu hút độc giả..."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
