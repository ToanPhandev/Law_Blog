"use client";

import { useState, useTransition, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { TipTapEditor } from "@/components/editor/TipTapEditor";
import { generateSlug } from "@/lib/slug";
import { uploadImageToStorage, deleteImageFromStorage } from "@/lib/storage";
import { createPostAction, updatePostAction, autoSavePostAction, parsePdfAction } from "@/app/actions/post";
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
  Cloud,
  CloudCheck,
  CloudOff,
  FileText,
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
    titleEn?: string | null;
    excerptEn?: string | null;
    contentEn?: string | null;
    seoTitleEn?: string | null;
    seoDescriptionEn?: string | null;
    categories?: { name: string }[];
    tags?: { name: string }[];
    legalDocs?: { id: string; title: string }[];
  };
  taxonomies: {
    categories: { id: string; name: string; nameEn?: string | null; slug?: string }[];
    tags: { id: string; name: string }[];
    legalDocs: { id: string; title: string; documentNo: string | null }[];
  };
}

export function PostForm({ initialData, taxonomies }: PostFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // ID bài viết hiện tại (có thể là bài cũ, hoặc bài mới vừa được auto-save gán ID)
  const [currentPostId, setCurrentPostId] = useState<string | null>(initialData?.id || null);

  // Ngôn ngữ đang soạn thảo ("vi" hoặc "en")
  const [activeLangTab, setActiveLangTab] = useState<"vi" | "en">("vi");

  // Tab hiển thị trên giao diện Mobile: "content" (Soạn nội dung) hoặc "settings" (Cài đặt & Phân loại)
  const [mobileActiveSection, setMobileActiveSection] = useState<"content" | "settings">("content");

  // Form State (Tiếng Việt)
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [isManualSlug, setIsManualSlug] = useState(!!initialData?.slug);
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || "");
  const [isCoverUploading, setIsCoverUploading] = useState(false);

  // Form State (Tiếng Anh)
  const [titleEn, setTitleEn] = useState(initialData?.titleEn || "");
  const [excerptEn, setExcerptEn] = useState(initialData?.excerptEn || "");
  const [contentEn, setContentEn] = useState(initialData?.contentEn || "");

  // SEO State
  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(initialData?.seoDescription || "");
  const [seoTitleEn, setSeoTitleEn] = useState(initialData?.seoTitleEn || "");
  const [seoDescriptionEn, setSeoDescriptionEn] = useState(initialData?.seoDescriptionEn || "");

  // Taxonomies State
  const [categorySuggestions, setCategorySuggestions] = useState<{ id: string; name: string; nameEn?: string | null; slug?: string }[]>(
    taxonomies.categories || []
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialData?.categories?.map((c) => c.name) || []
  );
  const [newCategoryInput, setNewCategoryInput] = useState("");

  const [tagSuggestions, setTagSuggestions] = useState<{ id: string; name: string }[]>(
    taxonomies.tags || []
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    initialData?.tags?.map((t) => t.name) || []
  );
  const [newTagInput, setNewTagInput] = useState("");

  const [selectedLegalDocIds, setSelectedLegalDocIds] = useState<string[]>(
    initialData?.legalDocs?.map((d) => d.id) || []
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const [isPdfParsing, setIsPdfParsing] = useState(false);
  const titleTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const titleEnTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Auto-save State & Refs
  const isDirtyRef = useRef(false);
  const isSavingRef = useRef(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [autoSaveStatus, setAutoSaveStatus] = useState<"idle" | "unsaved" | "saving" | "saved" | "error">("idle");
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  // Ref lưu dữ liệu mới nhất (Single Source of Truth) để hàm performAutoSave không phụ thuộc state, tránh reset bộ đếm khi gõ
  const formDataRef = useRef({
    currentPostId,
    title,
    slug,
    excerpt,
    content,
    coverImage,
    seoTitle,
    seoDescription,
    titleEn,
    excerptEn,
    contentEn,
    seoTitleEn,
    seoDescriptionEn,
    selectedCategories,
    selectedTags,
    selectedLegalDocIds,
  });

  useEffect(() => {
    formDataRef.current = {
      currentPostId,
      title,
      slug,
      excerpt,
      content,
      coverImage,
      seoTitle,
      seoDescription,
      titleEn,
      excerptEn,
      contentEn,
      seoTitleEn,
      seoDescriptionEn,
      selectedCategories,
      selectedTags,
      selectedLegalDocIds,
    };
  }, [
    currentPostId,
    title,
    slug,
    excerpt,
    content,
    coverImage,
    seoTitle,
    seoDescription,
    titleEn,
    excerptEn,
    contentEn,
    seoTitleEn,
    seoDescriptionEn,
    selectedCategories,
    selectedTags,
    selectedLegalDocIds,
  ]);

  // Hàm thực thi Tự động lưu bản nháp vào Database (Độc lập hoàn toàn, không phụ thuộc state)
  const performAutoSave = useCallback(async () => {
    if (isSavingRef.current || !isDirtyRef.current) return;

    const data = formDataRef.current;
    const trimmedTitle = data.title.trim();
    const trimmedContent = data.content.trim();
    const trimmedTitleEn = data.titleEn.trim();
    const trimmedContentEn = data.contentEn.trim();

    const hasVi = Boolean(trimmedTitle || (trimmedContent && trimmedContent !== "<p></p>"));
    const hasEn = Boolean(trimmedTitleEn || (trimmedContentEn && trimmedContentEn !== "<p></p>"));

    // Bỏ qua nếu cả tiếng Việt và tiếng Anh đều hoàn toàn rỗng
    if (!hasVi && !hasEn) return;

    isSavingRef.current = true;
    setAutoSaveStatus("saving");

    try {
      const payload = {
        id: data.currentPostId,
        title: trimmedTitle || trimmedTitleEn || "Bản nháp tự động",
        slug: data.slug,
        excerpt: data.excerpt,
        content: data.content,
        coverImage: data.coverImage,
        seoTitle: data.seoTitle || trimmedTitle,
        seoDescription: data.seoDescription || data.excerpt,
        titleEn: data.titleEn.trim() || undefined,
        excerptEn: data.excerptEn.trim() || undefined,
        contentEn: data.contentEn.trim() || undefined,
        seoTitleEn: data.seoTitleEn.trim() || data.titleEn.trim() || undefined,
        seoDescriptionEn: data.seoDescriptionEn.trim() || data.excerptEn.trim() || undefined,
        categoryNames: data.selectedCategories,
        tagNames: data.selectedTags,
        legalDocIds: data.selectedLegalDocIds,
      };

      const res = await autoSavePostAction(payload);

      if (res.success && res.id) {
        isDirtyRef.current = false;
        setAutoSaveStatus("saved");
        const now = new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
        setLastSavedTime(now);

        // Nếu đây là bài viết mới được tạo ID lần đầu qua auto-save:
        if (!data.currentPostId) {
          setCurrentPostId(res.id);
          window.history.replaceState(null, "", `/dashboard/posts/${res.id}/edit`);
        }

        // Lưu bản đệm vào LocalStorage
        try {
          localStorage.setItem(
            `law_blog_draft_${res.id}`,
            JSON.stringify({ ...payload, id: res.id, savedAt: new Date().toISOString() })
          );
        } catch {}
      } else {
        setAutoSaveStatus("error");
      }
    } catch (err) {
      console.error("Auto-save error:", err);
      setAutoSaveStatus("error");
    } finally {
      isSavingRef.current = false;
    }
  }, []); // ZERO dependencies -> Hàm luôn ổn định, không bị hủy/tạo lại

  // Hàm đánh dấu có thay đổi và kích hoạt lưu debounce sau 1.5 giây
  const markDirty = useCallback(() => {
    isDirtyRef.current = true;
    setAutoSaveStatus("unsaved");

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Sau khi dừng gõ 1.5 giây -> Lưu ngay lập tức
    debounceTimerRef.current = setTimeout(() => {
      if (isDirtyRef.current) {
        performAutoSave();
      }
    }, 1500);
  }, [performAutoSave]);

  // Bộ hẹn giờ liên tục: Cứ mỗi 10 giây nếu có thay đổi là tự lưu ngay
  useEffect(() => {
    const interval = setInterval(() => {
      if (isDirtyRef.current) {
        performAutoSave();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [performAutoSave]);

  // Dọn dẹp debounce timer khi unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // Cảnh báo người dùng nếu vô tình đóng tab khi có thay đổi chưa lưu
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirtyRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  // Kiểm tra khôi phục bản nháp từ LocalStorage nếu tạo bài mới sau khi bị sự cố
  useEffect(() => {
    if (!initialData?.id) {
      try {
        const localSaved = localStorage.getItem("law_blog_draft_new");
        if (localSaved) {
          const parsed = JSON.parse(localSaved);
          if (parsed?.title || parsed?.content || parsed?.titleEn || parsed?.contentEn) {
            toast("Phát hiện bản nháp chưa lưu trước đó", {
              description: "Hệ thống tìm thấy nội dung soạn thảo dở dang. Bạn có muốn khôi phục lại không?",
              action: {
                label: "Khôi phục",
                onClick: () => {
                  if (parsed.title) setTitle(parsed.title);
                  if (parsed.slug) setSlug(parsed.slug);
                  if (parsed.excerpt) setExcerpt(parsed.excerpt);
                  if (parsed.content) setContent(parsed.content);
                  if (parsed.coverImage) setCoverImage(parsed.coverImage);
                  if (parsed.seoTitle) setSeoTitle(parsed.seoTitle);
                  if (parsed.seoDescription) setSeoDescription(parsed.seoDescription);
                  if (parsed.titleEn) setTitleEn(parsed.titleEn);
                  if (parsed.excerptEn) setExcerptEn(parsed.excerptEn);
                  if (parsed.contentEn) setContentEn(parsed.contentEn);
                  if (parsed.seoTitleEn) setSeoTitleEn(parsed.seoTitleEn);
                  if (parsed.seoDescriptionEn) setSeoDescriptionEn(parsed.seoDescriptionEn);
                  if (parsed.categoryNames) setSelectedCategories(parsed.categoryNames);
                  if (parsed.tagNames) setSelectedTags(parsed.tagNames);
                  markDirty();
                  toast.success("Đã khôi phục nội dung bản nháp!");
                },
              },
            });
          }
        }
      } catch {
        // Bỏ qua lỗi
      }
    }
  }, [initialData?.id, markDirty]);

  // Tự động sinh slug khi thay đổi tiêu đề (nếu chưa gõ slug thủ công)
  const handleTitleChange = (val: string) => {
    setTitle(val);
    markDirty();
    if (!isManualSlug) {
      setSlug(generateSlug(val));
    }
  };

  const handleRegenerateSlug = () => {
    const freshSlug = generateSlug(title);
    setSlug(freshSlug);
    setIsManualSlug(false);
    markDirty();
    toast.info("Đã tái tạo đường dẫn chuẩn SEO từ tiêu đề.");
  };

  // Tự động điều chỉnh chiều cao của ô Tiêu đề khi nội dung thay đổi
  useEffect(() => {
    if (titleTextareaRef.current) {
      titleTextareaRef.current.style.height = "auto";
      titleTextareaRef.current.style.height = `${Math.max(56, titleTextareaRef.current.scrollHeight)}px`;
    }
  }, [title, activeLangTab]);

  useEffect(() => {
    if (titleEnTextareaRef.current) {
      titleEnTextareaRef.current.style.height = "auto";
      titleEnTextareaRef.current.style.height = `${Math.max(56, titleEnTextareaRef.current.scrollHeight)}px`;
    }
  }, [titleEn, activeLangTab]);

  // Upload Ảnh bìa
  const handleCoverUpload = async (file: File) => {
    setIsCoverUploading(true);
    const toastId = toast.loading("Đang tải ảnh bìa lên...");
    try {
      const result = await uploadImageToStorage(file);
      if (result.success && result.url) {
        setCoverImage(result.url);
        markDirty();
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
      markDirty();
      toast.info("Đã gỡ ảnh bìa.");
    }
  };

  // Xử lý đọc & trích xuất nội dung từ tập tin PDF
  const handlePdfUpload = async (file: File) => {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Vui lòng chọn tập tin có định dạng .pdf");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      toast.error("Kích thước file PDF không được vượt quá 20MB");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setIsPdfParsing(true);
    const toastId = toast.loading("Đang đọc và phân tích cấu trúc văn bản PDF...");

    try {
      const res = await parsePdfAction(formData);
      if (!res.success || !res.data) {
        toast.error(res.error || "Không thể phân tích file PDF", { id: toastId });
        return;
      }

      const { title: parsedTitle, excerpt: parsedExcerpt, content: parsedContent } = res.data;

      if (activeLangTab === "vi") {
        if (parsedTitle) {
          setTitle(parsedTitle);
          if (!isManualSlug) {
            setSlug(generateSlug(parsedTitle));
          }
        }
        if (parsedExcerpt) {
          setExcerpt(parsedExcerpt);
        }
        if (parsedContent) {
          setContent(parsedContent);
        }
      } else {
        if (parsedTitle) {
          setTitleEn(parsedTitle);
        }
        if (parsedExcerpt) {
          setExcerptEn(parsedExcerpt);
        }
        if (parsedContent) {
          setContentEn(parsedContent);
        }
      }

      markDirty();
      toast.success(
        `Đã trích xuất nội dung từ PDF thành công vào bản ${activeLangTab === "vi" ? "Tiếng Việt" : "English"}!`,
        { id: toastId }
      );
    } catch (err: any) {
      console.error("Lỗi khi upload PDF:", err);
      toast.error("Đã xảy ra lỗi khi đọc tập tin PDF: " + (err?.message || "Lỗi không xác định"), { id: toastId });
    } finally {
      setIsPdfParsing(false);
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
    if (!categorySuggestions.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setCategorySuggestions((prev) => [...prev, { id: `temp-${Date.now()}`, name: trimmed }]);
    }
    setNewCategoryInput("");
    markDirty();
  };

  const handleRemoveCategory = (name: string) => {
    setSelectedCategories(selectedCategories.filter((c) => c !== name));
    markDirty();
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
    if (!tagSuggestions.some((t) => t.name.toLowerCase() === trimmed.toLowerCase())) {
      setTagSuggestions((prev) => [...prev, { id: `temp-${Date.now()}`, name: trimmed }]);
    }
    setNewTagInput("");
    markDirty();
  };

  const handleRemoveTag = (name: string) => {
    setSelectedTags(selectedTags.filter((t) => t !== name));
    markDirty();
  };

  // Toggle Văn bản luật
  const toggleLegalDoc = (id: string) => {
    if (selectedLegalDocIds.includes(id)) {
      setSelectedLegalDocIds(selectedLegalDocIds.filter((docId) => docId !== id));
    } else {
      setSelectedLegalDocIds([...selectedLegalDocIds, id]);
    }
    markDirty();
  };

  // Lưu hoặc Xuất bản bài viết thủ công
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
        titleEn: titleEn.trim() || undefined,
        excerptEn: excerptEn.trim() || undefined,
        contentEn: contentEn.trim() || undefined,
        seoTitleEn: seoTitleEn.trim() || titleEn.trim() || undefined,
        seoDescriptionEn: seoDescriptionEn.trim() || excerptEn.trim() || undefined,
        categoryNames: selectedCategories,
        tagNames: selectedTags,
        legalDocIds: selectedLegalDocIds,
      };

      const targetId = currentPostId || initialData?.id;

      if (targetId) {
        // Chỉnh sửa bài viết cũ (hoặc bài mới đã được auto-save tạo ID)
        const res = await updatePostAction(targetId, payload);
        if (res.error) {
          toast.error(res.error);
        } else {
          isDirtyRef.current = false;
          setAutoSaveStatus("saved");
          try {
            localStorage.removeItem(`law_blog_draft_${targetId}`);
            localStorage.removeItem("law_blog_draft_new");
          } catch {}
          toast.success(publish ? "Đã xuất bản bài viết thành công!" : "Đã cập nhật bản nháp!");
          router.push("/dashboard/posts");
        }
      } else {
        // Tạo bài viết mới hoàn toàn
        const res = await createPostAction(payload);
        if (res.error) {
          toast.error(res.error);
        } else {
          isDirtyRef.current = false;
          setAutoSaveStatus("saved");
          try {
            localStorage.removeItem("law_blog_draft_new");
          } catch {}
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
            {currentPostId ? "Chỉnh sửa bài viết" : "Soạn bài viết mới"}
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto shrink-0">
          {/* Chỉ báo trạng thái Tự động lưu ngầm liên tục */}
          <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs px-3.5 py-1.5 rounded-full border border-gray-200 dark:border-[#1c2a3a] bg-gray-50 dark:bg-[#080e15]/60 transition-all select-none shadow-2xs self-center sm:self-auto">
            {autoSaveStatus === "saving" && (
              <>
                <Loader2 className="w-3.5 h-3.5 text-[#0f2942] dark:text-[#f4d48b] animate-spin" />
                <span className="text-[#0f2942] dark:text-[#f4d48b] font-medium">Đang lưu Database...</span>
              </>
            )}
            {autoSaveStatus === "saved" && (
              <>
                <CloudCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                  {lastSavedTime ? `Đã lưu Database lúc ${lastSavedTime}` : "Đã lưu bản nháp"}
                </span>
              </>
            )}
            {autoSaveStatus === "unsaved" && (
              <>
                <Cloud className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                <span className="text-amber-700 dark:text-amber-300 font-medium">Có thay đổi (sẽ lưu sau 1.5s)</span>
              </>
            )}
            {autoSaveStatus === "error" && (
              <>
                <CloudOff className="w-3.5 h-3.5 text-red-500" />
                <span className="text-red-600 dark:text-red-400 font-medium">Lỗi kết nối, đang thử lại...</span>
              </>
            )}
            {autoSaveStatus === "idle" && (
              <>
                <Cloud className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-gray-500 dark:text-slate-400">Tự động lưu liên tục bật</span>
              </>
            )}
          </div>

          {/* Cụm nút Lưu bản nháp & Xuất bản ngay - Luôn cố định trên cùng 1 hàng duy nhất ở mọi tỷ lệ màn hình */}
          <div className="flex items-center gap-2 flex-nowrap w-full sm:w-auto shrink-0">
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleSave(false)}
              className="flex-1 sm:flex-none justify-center whitespace-nowrap flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg border border-gray-300 dark:border-[#1c2a3a] bg-white dark:bg-[#1c2a3a] hover:bg-gray-50 dark:hover:bg-[#25374d] text-[#0f2942] dark:text-[#f4d48b] text-xs sm:text-sm font-semibold transition-all shadow-xs disabled:opacity-50"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <Save className="w-4 h-4 shrink-0" />}
              <span>Lưu bản nháp</span>
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleSave(true)}
              className="flex-1 sm:flex-none justify-center whitespace-nowrap flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] text-xs sm:text-sm font-semibold transition-all shadow-xs disabled:opacity-50"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <Send className="w-4 h-4 shrink-0" />}
              <span>Xuất bản ngay</span>
            </button>
          </div>
        </div>
      </div>

      {/* Nút chuyển đổi Tab trên Mobile: [Soạn nội dung] ↔ [Cài đặt & Phân loại] */}
      <div className="flex lg:hidden items-center p-1 bg-gray-100 dark:bg-[#080e15] rounded-xl border border-gray-200 dark:border-[#1c2a3a]">
        <button
          type="button"
          onClick={() => setMobileActiveSection("content")}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all ${
            mobileActiveSection === "content"
              ? "bg-white dark:bg-[#0f1a26] text-[#0f2942] dark:text-[#f4d48b] shadow-xs"
              : "text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200"
          }`}
        >
          <FileText className="w-4 h-4 shrink-0" />
          <span>Soạn nội dung</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileActiveSection("settings")}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all ${
            mobileActiveSection === "settings"
              ? "bg-white dark:bg-[#0f1a26] text-[#0f2942] dark:text-[#f4d48b] shadow-xs"
              : "text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200"
          }`}
        >
          <FolderTree className="w-4 h-4 shrink-0" />
          <span>Cài đặt & Phân loại</span>
        </button>
      </div>

      {/* Bố cục 2 Cột: Nội dung (70%) & Sidebar Cài đặt (30%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CỘT NỘI DUNG CHÍNH (8 / 12 ~ 67%) */}
        <div className={`lg:col-span-8 space-y-6 ${mobileActiveSection === "content" ? "block" : "hidden lg:block"}`}>
          {/* Thanh chuyển đổi ngôn ngữ & Nút Nhập từ PDF */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex items-center gap-1.5 p-1.5 bg-gray-100 dark:bg-[#080e15] rounded-xl border border-gray-200 dark:border-[#1c2a3a] w-fit shadow-2xs">
              <button
                type="button"
                onClick={() => setActiveLangTab("vi")}
                className={`relative z-10 flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  activeLangTab === "vi"
                    ? "text-[#0f2942] dark:text-[#f4d48b]"
                    : "text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {activeLangTab === "vi" && (
                  <motion.div
                    layoutId="active-post-lang-tab"
                    className="absolute inset-0 bg-white dark:bg-[#0f2942] rounded-lg shadow-xs -z-10 border border-gray-200/50 dark:border-[#1c2a3a]"
                    transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  />
                )}
                <span>🇻🇳</span>
                <span>Bản Tiếng Việt (Chính)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveLangTab("en")}
                className={`relative z-10 flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  activeLangTab === "en"
                    ? "text-[#0f2942] dark:text-[#f4d48b]"
                    : "text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {activeLangTab === "en" && (
                  <motion.div
                    layoutId="active-post-lang-tab"
                    className="absolute inset-0 bg-white dark:bg-[#0f2942] rounded-lg shadow-xs -z-10 border border-gray-200/50 dark:border-[#1c2a3a]"
                    transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  />
                )}
                <span>🇬🇧</span>
                <span>Bản English</span>
              </button>
            </div>

            {/* Nút nhập dữ liệu tự động từ file PDF */}
            <div className="flex items-center gap-2">
              <input
                ref={pdfInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handlePdfUpload(file);
                  }
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                disabled={isPdfParsing || isPending}
                onClick={() => pdfInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl bg-white dark:bg-[#0f1a26] text-gray-700 dark:text-slate-200 border border-gray-200 dark:border-[#1c2a3a] hover:bg-gray-50 dark:hover:bg-[#162536] hover:border-gray-300 dark:hover:border-slate-700 transition shadow-2xs disabled:opacity-50 cursor-pointer"
                title={`Tự động đọc nội dung PDF và điền vào bản ${activeLangTab === "vi" ? "Tiếng Việt" : "English"}`}
              >
                {isPdfParsing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                    <span>Đang đọc file PDF...</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-3.5 h-3.5 text-red-500" />
                    <span>Nhập từ PDF ({activeLangTab === "vi" ? "Tiếng Việt" : "English"})</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeLangTab === "vi" ? (
              <motion.div
                key="vi-editor-tab"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="space-y-6"
              >
                {/* Card Tiêu đề & Slug (Tiếng Việt) */}
                <div className="bg-white dark:bg-[#0f1a26] p-6 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs space-y-4 transition-colors">
                  <div className="relative">
                    <textarea
                      ref={titleTextareaRef}
                      rows={1}
                      placeholder="Nhập tiêu đề bài viết pháp lý tại đây..."
                      value={title}
                      onChange={(e) => {
                        handleTitleChange(e.target.value);
                        e.target.style.height = "auto";
                        e.target.style.height = `${Math.max(56, e.target.scrollHeight)}px`;
                      }}
                      className="w-full text-2xl sm:text-3xl font-bold font-serif text-[#0f2942] dark:text-slate-50 placeholder:text-gray-400 dark:placeholder:text-slate-500 border-none outline-none focus:ring-0 bg-transparent p-0 resize-y min-h-[3.5rem] leading-snug overflow-hidden transition-none"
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
                        markDirty();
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

                {/* Khung Soạn thảo TipTap (Tiếng Việt) */}
                <div>
                  <TipTapEditor
                    content={content}
                    onChange={(html) => {
                      setContent(html);
                      markDirty();
                    }}
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="en-editor-tab"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="space-y-6"
              >
                {/* Card Tiêu đề Tiếng Anh */}
                <div className="bg-white dark:bg-[#0f1a26] p-6 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs space-y-3 transition-colors">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wider">
                      English Title (Tiêu đề Tiếng Anh)
                    </label>
                    <span className="text-[11px] text-gray-400 dark:text-slate-500 italic">
                      (Để trống nếu bài viết chỉ xuất bản bằng Tiếng Việt)
                    </span>
                  </div>
                  <div className="relative">
                    <textarea
                      ref={titleEnTextareaRef}
                      rows={1}
                      placeholder="Enter English title for foreign readers..."
                      value={titleEn}
                      onChange={(e) => {
                        setTitleEn(e.target.value);
                        markDirty();
                        e.target.style.height = "auto";
                        e.target.style.height = `${Math.max(56, e.target.scrollHeight)}px`;
                      }}
                      className="w-full text-2xl sm:text-3xl font-bold font-serif text-[#0f2942] dark:text-slate-50 placeholder:text-gray-400 dark:placeholder:text-slate-500 border-none outline-none focus:ring-0 bg-transparent p-0 resize-y min-h-[3.5rem] leading-snug overflow-hidden transition-none"
                    />
                  </div>
                </div>

                {/* Khung Soạn thảo TipTap (Tiếng Anh) */}
                <div>
                  <div className="mb-2 text-xs text-gray-500 dark:text-slate-400 flex items-center justify-between">
                    <span>Nội dung bài viết phiên bản Tiếng Anh (English Content):</span>
                    <span>Dùng chung ảnh bìa, chuyên mục và thẻ với bản gốc</span>
                  </div>
                  <TipTapEditor
                    content={contentEn}
                    onChange={(html) => {
                      setContentEn(html);
                      markDirty();
                    }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* CỘT SIDEBAR CÀI ĐẶT (4 / 12 ~ 33%) */}
        <div className={`lg:col-span-4 space-y-6 ${mobileActiveSection === "settings" ? "block" : "hidden lg:block"}`}>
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
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0f2942] dark:text-slate-100">
                {activeLangTab === "vi" ? "Đoạn tóm tắt ngắn (Excerpt)" : "Short Excerpt (English)"}
              </h3>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-gray-100 dark:bg-[#1c2a3a] text-gray-600 dark:text-slate-300">
                {activeLangTab === "vi" ? "🇻🇳 Tiếng Việt" : "🇬🇧 English"}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              {activeLangTab === "vi"
                ? "Hiển thị trên thẻ bài viết ngoài trang chủ và làm mô tả bài viết."
                : "Displayed on article preview cards when browsing in English."}
            </p>
            {activeLangTab === "vi" ? (
              <textarea
                rows={3}
                value={excerpt}
                onChange={(e) => {
                  setExcerpt(e.target.value);
                  markDirty();
                }}
                placeholder="Tóm tắt nội dung chính trong 2-3 câu..."
                className="w-full text-xs p-3 rounded-lg border border-gray-200 dark:border-[#1c2a3a] bg-gray-50/50 dark:bg-[#080e15]/60 focus:outline-none focus:border-[#c29b38] text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 resize-none"
              />
            ) : (
              <textarea
                rows={3}
                value={excerptEn}
                onChange={(e) => {
                  setExcerptEn(e.target.value);
                  markDirty();
                }}
                placeholder="Brief summary in English for cards & snippets..."
                className="w-full text-xs p-3 rounded-lg border border-gray-200 dark:border-[#1c2a3a] bg-gray-50/50 dark:bg-[#080e15]/60 focus:outline-none focus:border-[#c29b38] text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 resize-none"
              />
            )}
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
                  selectedCategories.map((cat) => {
                    const matched = categorySuggestions.find((c) => c.name === cat);
                    return (
                      <span
                        key={cat}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-[#fdf4df] dark:bg-[#c29b38]/15 text-[#85631e] dark:text-[#f4d48b] border border-[#c29b38]/30 dark:border-[#c29b38]/40 max-w-full"
                      >
                        <span className="truncate">{cat}{matched?.nameEn ? ` (${matched.nameEn})` : ""}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCategory(cat)}
                          className="hover:text-red-600 dark:hover:text-red-400 shrink-0 ml-0.5 transition-colors"
                          title="Xoá chuyên mục"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })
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
              {categorySuggestions.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {categorySuggestions
                    .filter((c) => !selectedCategories.includes(c.name))
                    .slice(0, 10)
                    .map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleAddCategory(c.name)}
                        className="text-[11px] px-2 py-0.5 bg-gray-100 dark:bg-[#1c2a3a] hover:bg-[#fdf4df] dark:hover:bg-[#c29b38]/20 text-gray-600 dark:text-slate-300 hover:text-[#85631e] dark:hover:text-[#f4d48b] rounded transition-colors"
                        title={c.nameEn ? `Tên tiếng Anh: ${c.nameEn}` : undefined}
                      >
                        + {c.name}{c.nameEn ? ` (${c.nameEn})` : ""}
                      </button>
                    ))}
                </div>
              )}
              <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-2">
                💡 Hệ thống tự hiển thị Tiếng Việt hoặc Tiếng Anh tương ứng theo ngôn ngữ độc giả đang xem.
              </p>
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

              {/* Gợi ý tag có sẵn */}
              {tagSuggestions.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {tagSuggestions
                    .filter((t) => !selectedTags.includes(t.name))
                    .slice(0, 10)
                    .map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleAddTag(t.name)}
                        className="text-[11px] px-2 py-0.5 bg-gray-100 dark:bg-[#1c2a3a] hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-gray-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 rounded transition-colors"
                      >
                        + {t.name}
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Card 4: Dẫn chiếu Văn bản Pháp Luật */}
          <div className="bg-white dark:bg-[#0f1a26] p-5 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs space-y-3 transition-colors">
            <h3 className="text-sm font-semibold text-[#0f2942] dark:text-slate-100 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#0f2942] dark:text-[#f4d48b]" />
              Căn cứ Pháp lý liên quan
            </h3>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Chọn các bộ luật hoặc nghị định mà bài viết này căn cứ để phân tích.
            </p>

            {taxonomies.legalDocs.length === 0 ? (
              <p className="text-xs text-gray-400 dark:text-slate-500 italic">Chưa có văn bản luật trong hệ thống.</p>
            ) : (
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 divide-y divide-gray-50 dark:divide-[#1c2a3a]">
                {taxonomies.legalDocs.map((doc) => {
                  const isChecked = selectedLegalDocIds.includes(doc.id);
                  return (
                    <label
                      key={doc.id}
                      className="flex items-start gap-2 pt-1.5 first:pt-0 cursor-pointer group"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleLegalDoc(doc.id)}
                        className="mt-0.5 rounded text-[#0f2942] focus:ring-[#0f2942] dark:focus:ring-[#c29b38] dark:bg-[#080e15]"
                      />
                      <div className="text-xs">
                        <span className="font-medium text-gray-800 dark:text-slate-200 group-hover:text-[#0f2942] dark:group-hover:text-[#f4d48b]">
                          {doc.title}
                        </span>
                        {doc.documentNo && (
                          <span className="block text-[11px] text-gray-400 dark:text-slate-500">
                            Số: {doc.documentNo}
                          </span>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Card 5: Tối ưu SEO */}
          <div className="bg-white dark:bg-[#0f1a26] p-5 rounded-xl border border-gray-200 dark:border-[#1c2a3a] shadow-xs space-y-3 transition-colors">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0f2942] dark:text-slate-100 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0f2942] dark:text-[#f4d48b]" />
                Xem trước SEO trên Google
              </h3>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-gray-100 dark:bg-[#1c2a3a] text-gray-600 dark:text-slate-300">
                {activeLangTab === "vi" ? "🇻🇳 Tiếng Việt" : "🇬🇧 English"}
              </span>
            </div>

            {/* Khung mô phỏng Google Snippet */}
            <div className="p-3 bg-gray-50 dark:bg-[#080e15]/60 rounded-lg border border-gray-100 dark:border-[#1c2a3a] space-y-1">
              <div className="text-[11px] text-gray-500 dark:text-slate-400 truncate">
                https://congnhanphaply.vn/blog/{slug || "duong-dan-bai-viet"}
              </div>
              <div className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer truncate">
                {activeLangTab === "vi"
                  ? seoTitle || title || "Tiêu đề bài viết hiển thị trên Google Search"
                  : seoTitleEn || titleEn || "English title displayed on Google Search"}
              </div>
              <div className="text-xs text-gray-600 dark:text-slate-400 line-clamp-2">
                {activeLangTab === "vi"
                  ? seoDescription || excerpt || "Mô tả bài viết sẽ xuất hiện ở đây khi hiển thị kết quả tìm kiếm trên Google..."
                  : seoDescriptionEn || excerptEn || "English meta description will appear here on search results..."}
              </div>
            </div>

            <div className="space-y-3 pt-2">
              {activeLangTab === "vi" ? (
                <>
                  <div>
                    <label className="text-xs font-medium text-gray-700 dark:text-slate-300 block mb-1">
                      Tiêu đề SEO (Mặc định lấy theo tiêu đề bài viết)
                    </label>
                    <input
                      type="text"
                      value={seoTitle}
                      onChange={(e) => {
                        setSeoTitle(e.target.value);
                        markDirty();
                      }}
                      placeholder={title || "Nhập tiêu đề SEO..."}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-[#1c2a3a] bg-gray-50/50 dark:bg-[#080e15]/60 focus:outline-none focus:border-[#c29b38] text-gray-900 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-gray-700 dark:text-slate-300 block mb-1">
                      Mô tả SEO Meta Description
                    </label>
                    <textarea
                      rows={2}
                      value={seoDescription}
                      onChange={(e) => {
                        setSeoDescription(e.target.value);
                        markDirty();
                      }}
                      placeholder={excerpt || "Nhập mô tả SEO..."}
                      className="w-full text-xs p-3 rounded-lg border border-gray-200 dark:border-[#1c2a3a] bg-gray-50/50 dark:bg-[#080e15]/60 focus:outline-none focus:border-[#c29b38] text-gray-900 dark:text-slate-100 resize-none"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="text-xs font-medium text-gray-700 dark:text-slate-300 block mb-1">
                      English SEO Title (Mặc định lấy theo English Title)
                    </label>
                    <input
                      type="text"
                      value={seoTitleEn}
                      onChange={(e) => {
                        setSeoTitleEn(e.target.value);
                        markDirty();
                      }}
                      placeholder={titleEn || "Enter English SEO title..."}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-[#1c2a3a] bg-gray-50/50 dark:bg-[#080e15]/60 focus:outline-none focus:border-[#c29b38] text-gray-900 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-gray-700 dark:text-slate-300 block mb-1">
                      English SEO Meta Description
                    </label>
                    <textarea
                      rows={2}
                      value={seoDescriptionEn}
                      onChange={(e) => {
                        setSeoDescriptionEn(e.target.value);
                        markDirty();
                      }}
                      placeholder={excerptEn || "Enter English SEO meta description..."}
                      className="w-full text-xs p-3 rounded-lg border border-gray-200 dark:border-[#1c2a3a] bg-gray-50/50 dark:bg-[#080e15]/60 focus:outline-none focus:border-[#c29b38] text-gray-900 dark:text-slate-100 resize-none"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Thanh hành động Lưu nháp / Xuất bản nổi bám đáy trên Mobile */}
      <div className="fixed bottom-[calc(3.5rem+max(env(safe-area-inset-bottom,0px),6px))] inset-x-0 z-30 bg-white/95 dark:bg-[#0f1a26]/95 backdrop-blur-md border-t border-gray-200 dark:border-[#1c2a3a] px-4 py-2.5 flex items-center justify-between gap-2 lg:hidden shadow-lg shadow-black/10">
        <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400 min-w-0">
          {autoSaveStatus === "saving" && (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#c29b38] shrink-0" />
              <span className="truncate text-[11px] font-medium text-[#c29b38]">Đang lưu...</span>
            </>
          )}
          {autoSaveStatus === "saved" && (
            <>
              <CloudCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span className="truncate text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                {lastSavedTime ? `Đã lưu ${lastSavedTime}` : "Đã lưu"}
              </span>
            </>
          )}
          {autoSaveStatus === "unsaved" && (
            <>
              <Cloud className="w-3.5 h-3.5 text-amber-500 animate-pulse shrink-0" />
              <span className="truncate text-[11px] font-medium text-amber-600 dark:text-amber-400">Có thay đổi</span>
            </>
          )}
          {autoSaveStatus === "idle" && (
            <>
              <Cloud className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span className="truncate text-[11px]">Tự động lưu bật</span>
            </>
          )}
          {autoSaveStatus === "error" && (
            <>
              <CloudOff className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <span className="truncate text-[11px] font-medium text-red-500">Lỗi lưu</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSave(false)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-[#1c2a3a] bg-white dark:bg-[#1c2a3a] text-[#0f2942] dark:text-[#f4d48b] text-xs font-semibold disabled:opacity-50 cursor-pointer shadow-2xs"
          >
            {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Lưu nháp
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSave(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0f2942] hover:bg-[#163a5c] text-white dark:bg-[#c29b38] dark:hover:bg-[#d6ad44] dark:text-[#080e15] text-xs font-semibold disabled:opacity-50 cursor-pointer shadow-2xs"
          >
            {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Xuất bản
          </button>
        </div>
      </div>
    </div>
  );
}
