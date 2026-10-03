"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Edit, Trash2, Globe, EyeOff, Loader2, ExternalLink } from "lucide-react";
import { deletePostAction, togglePublishAction } from "@/app/actions/post";
import { toast } from "sonner";

interface PostRowActionsProps {
  post: {
    id: string;
    title: string;
    slug: string;
    published: boolean;
    authorId: string;
  };
  currentUserId?: string;
  isSuperAdmin?: boolean;
}

export function PostRowActions({ post, currentUserId, isSuperAdmin }: PostRowActionsProps) {
  const [isPending, startTransition] = useTransition();
  const [published, setPublished] = useState(post.published);

  const canManage = isSuperAdmin || post.authorId === currentUserId;

  const handleTogglePublish = () => {
    startTransition(async () => {
      const res = await togglePublishAction(post.id);
      if (res.error) {
        toast.error(res.error);
      } else {
        setPublished(res.published ?? !published);
        toast.success(
          res.published ? "Bài viết đã được xuất bản công khai!" : "Đã chuyển bài viết về bản nháp!"
        );
      }
    });
  };

  const handleDelete = () => {
    if (!confirm(`Bạn có chắc chắn muốn xóa bài viết "${post.title}" không? Hành động này không thể hoàn tác.`)) {
      return;
    }

    startTransition(async () => {
      const res = await deletePostAction(post.id);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Đã xóa bài viết thành công!");
      }
    });
  };

  if (!canManage) {
    return <span className="text-xs text-gray-400">Chỉ xem</span>;
  }

  return (
    <div className="flex items-center justify-end gap-1.5">
      {/* Nút Xem trước */}
      <a
        href={`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/blog/${post.slug}`}
        target="_blank"
        rel="noopener noreferrer"
        title="Xem bài viết ngoài trang web"
        className="p-1.5 rounded-lg hover:bg-[#f0f5fa] dark:hover:bg-[#1c2a3a] text-gray-500 hover:text-[#0f2942] dark:text-slate-400 dark:hover:text-[#f4d48b] transition-colors"
      >
        <ExternalLink className="w-4 h-4" />
      </a>

      {/* Nút Đổi trạng thái */}
      <button
        type="button"
        disabled={isPending}
        onClick={handleTogglePublish}
        title={published ? "Chuyển thành bản nháp" : "Xuất bản ngay"}
        className={`p-1.5 rounded-lg transition-colors ${
          published
            ? "hover:bg-amber-50 dark:hover:bg-amber-950/40 text-amber-600 dark:text-amber-400"
            : "hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
        }`}
      >
        {isPending ? (
          <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
        ) : published ? (
          <EyeOff className="w-4 h-4" />
        ) : (
          <Globe className="w-4 h-4" />
        )}
      </button>

      {/* Nút Chỉnh sửa */}
      <Link
        href={`/dashboard/posts/${post.id}/edit`}
        title="Chỉnh sửa nội dung"
        className="p-1.5 rounded-lg hover:bg-[#f0f5fa] dark:hover:bg-[#1c2a3a] text-[#0f2942] dark:text-[#f4d48b] transition-colors"
      >
        <Edit className="w-4 h-4" />
      </Link>

      {/* Nút Xóa */}
      <button
        type="button"
        disabled={isPending}
        onClick={handleDelete}
        title="Xóa bài viết"
        className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 transition-colors disabled:opacity-50"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
