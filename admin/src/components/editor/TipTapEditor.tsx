"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import Placeholder from "@tiptap/extension-placeholder";

import { EditorToolbar } from "./EditorToolbar";
import { EditorBubbleMenu } from "./EditorBubbleMenu";
import { uploadImageToStorage } from "@/lib/storage";
import { toast } from "sonner";
import { useState, useCallback, useEffect } from "react";
import { Loader2 } from "lucide-react";

interface TipTapEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

const cellBgAttribute = {
  default: null as string | null,
  parseHTML: (element: HTMLElement) => element.getAttribute("data-cell-bg") || null,
  renderHTML: (attributes: { cellBg?: string | null }) => {
    if (!attributes.cellBg) return {};
    return { "data-cell-bg": attributes.cellBg };
  },
};

const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      cellBg: cellBgAttribute,
    };
  },
});

const CustomTableHeader = TableHeader.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      cellBg: cellBgAttribute,
    };
  },
});

export function TipTapEditor({
  content,
  onChange,
  placeholder = "Bắt đầu soạn thảo nội dung bài viết pháp lý tại đây... Kéo thả hoặc dán ảnh trực tiếp...",
}: TipTapEditorProps) {
  const [isUploading, setIsUploading] = useState(false);

  // Xử lý upload file ảnh lên Supabase Storage và chèn vào Editor
  const handleUploadAndInsert = useCallback(
    async (file: File, editorInstance: any) => {
      if (!editorInstance) return;

      setIsUploading(true);
      const toastId = toast.loading(`Đang tải ảnh "${file.name}" lên...`);

      try {
        const result = await uploadImageToStorage(file);

        if (result.success && result.url) {
          editorInstance
            .chain()
            .focus()
            .setImage({ src: result.url, alt: file.name })
            .run();
          toast.success("Tải ảnh lên thành công!", { id: toastId });
        } else {
          toast.error(result.error || "Không thể tải ảnh lên.", { id: toastId });
        }
      } catch (error) {
        toast.error("Đã xảy ra lỗi trong quá trình tải ảnh.", { id: toastId });
      } finally {
        setIsUploading(false);
      }
    },
    []
  );

  const editor = useEditor({
    immediatelyRender: false, // Tránh xung đột Hydration với Next.js SSR
    shouldRerenderOnTransaction: true, // Cập nhật tức thì trạng thái thanh công cụ (isInTable, merge/split...)
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4],
        },
      }),
      Underline,
      TextAlign.configure({
        types: ["heading", "paragraph", "blockquote", "listItem"],
      }),
      TextStyle,
      Color,
      Highlight.configure({
        multicolor: true,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      Image.configure({
        inline: false,
        allowBase64: false,
      }),
      Table.configure({
        resizable: true,
        cellMinWidth: 120,
        renderWrapper: true,
        allowTableNodeSelection: true,
      }),
      TableRow,
      CustomTableHeader,
      CustomTableCell,
      Placeholder.configure({
        placeholder,
      }),
    ],
    content,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose-base dark:prose-invert max-w-none focus:outline-none min-h-[420px] p-6 text-gray-800 dark:text-slate-100 leading-[1.8]",
      },
      // Bắt sự kiện Dán ảnh (Ctrl + V), nhưng ưu tiên giữ nguyên bảng/HTML khi dán từ Excel, Word, Sheets
      handlePaste: (_view, event) => {
        const htmlData = event.clipboardData?.getData("text/html") || "";
        const hasTableHtml = /<table[\s>]/i.test(htmlData);
        const hasRichTextWithoutImg =
          /<(p|div|span|h[1-6]|ul|ol|li)[\s>]/i.test(htmlData) &&
          !/<img[\s>]/i.test(htmlData);

        if (hasTableHtml || hasRichTextWithoutImg) {
          return false;
        }

        const items = event.clipboardData?.items;
        if (!items) return false;

        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (item.type.startsWith("image/")) {
            event.preventDefault();
            const file = item.getAsFile();
            if (file && editor) {
              handleUploadAndInsert(file, editor);
              return true;
            }
          }
        }
        return false;
      },
      // Bắt sự kiện Kéo - Thả ảnh (Drag & Drop)
      handleDrop: (view, event) => {
        const files = event.dataTransfer?.files;
        if (!files || files.length === 0) return false;

        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          if (file.type.startsWith("image/")) {
            event.preventDefault();
            if (editor) {
              handleUploadAndInsert(file, editor);
              return true;
            }
          }
        }
        return false;
      },
      // Bắt phím Tab / Shift+Tab: nhảy ô nếu đang trong bảng (chuẩn Excel), ngược lại thụt đầu dòng như Word
      handleKeyDown: (_view, event) => {
        if (event.key !== "Tab") return false;

        event.preventDefault();

        if (editor) {
          if (editor.isActive("table")) {
            if (event.shiftKey) {
              editor.chain().focus().goToPreviousCell().run();
            } else {
              editor.chain().focus().goToNextCell().run();
            }
            return true;
          }

          if (event.shiftKey) {
            // Shift+Tab: giảm cấp list item (nếu đang trong list), không làm gì với đoạn văn
            editor.chain().focus().liftListItem("listItem").run();
          } else {
            // Tab: tăng cấp list item nếu đang trong list,
            // ngược lại chèn ký tự tab thụt đầu dòng vào đoạn văn
            const didSink = editor.chain().focus().sinkListItem("listItem").run();
            if (!didSink) {
              editor.chain().focus().insertContent("\t").run();
            }
          }
        }

        return true;
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Đồng bộ nội dung vào Editor khi content thay đổi từ bên ngoài (ví dụ: bóc tách PDF, khôi phục bản nháp)
  useEffect(() => {
    if (!editor || editor.isFocused) return;
    if (content !== editor.getHTML()) {
      editor.commands.setContent(content, { emitUpdate: false });
    }
  }, [content, editor]);

  return (
    <div className="tiptap-editor-container relative min-w-0 max-w-full border border-gray-200 dark:border-[#1c2a3a] rounded-xl bg-white dark:bg-[#0f1a26] shadow-xs transition-colors">
      {/* Thanh công cụ Word di chuyển bám màn hình */}
      <EditorToolbar
        editor={editor}
        onImageSelect={(file) => editor && handleUploadAndInsert(file, editor)}
      />

      {/* Mini Bubble Menu nổi tại chỗ khi bôi đen văn bản */}
      <EditorBubbleMenu editor={editor} />

      {/* Hiệu ứng loading khi đang upload ảnh ngầm */}
      {isUploading && (
        <div className="absolute inset-0 bg-white/70 dark:bg-[#0f1a26]/70 backdrop-blur-[1px] z-40 flex flex-col items-center justify-center rounded-xl transition-all">
          <Loader2 className="w-8 h-8 text-[#0f2942] dark:text-[#f4d48b] animate-spin mb-2" />
          <p className="text-sm font-medium text-gray-700 dark:text-slate-200">
            Đang tải ảnh lên hệ thống...
          </p>
        </div>
      )}

      {/* Khung soạn thảo */}
      <EditorContent editor={editor} className="min-w-0 max-w-full" />
    </div>
  );
}
