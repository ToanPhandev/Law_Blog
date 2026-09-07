"use client";

import { type Editor } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
  Table as TableIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Undo,
  Redo,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Palette,
  Minus,
  Rows,
  Columns,
  Trash2,
} from "lucide-react";
import { useState, useRef } from "react";

interface EditorToolbarProps {
  editor: Editor | null;
  onImageSelect?: (file: File) => void;
}

export function EditorToolbar({ editor, onImageSelect }: EditorToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showHighlightPicker, setShowHighlightPicker] = useState(false);

  if (!editor) return null;

  const setLink = () => {
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("Nhập đường dẫn liên kết:", previousUrl || "https://");
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onImageSelect) {
      onImageSelect(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const colors = [
    { label: "Mặc định", value: "inherit" },
    { label: "Đen", value: "#111827" },
    { label: "Xanh dương", value: "#1E3A8A" },
    { label: "Đỏ", value: "#DC2626" },
    { label: "Xanh lá", value: "#16A34A" },
    { label: "Vàng cam", value: "#D97706" },
  ];

  const highlights = [
    { label: "Bỏ highlight", value: "" },
    { label: "Vàng", value: "#fef08a" },
    { label: "Xanh lá", value: "#bbf7d0" },
    { label: "Xanh biển", value: "#bfdbfe" },
    { label: "Hồng", value: "#fbcfe8" },
    { label: "Cam", value: "#fed7aa" },
  ];

  const isInTable = editor.isActive("table");

  return (
    <div className="sticky top-0 z-20 flex flex-wrap items-center gap-1 p-2 bg-gray-50 dark:bg-slate-800/90 border-b border-gray-200 dark:border-slate-700 rounded-t-xl backdrop-blur-sm">
      {/* Ẩn input file chọn ảnh */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
        className="hidden"
      />

      {/* Group 1: Undo / Redo */}
      <div className="flex items-center gap-0.5 pr-1.5 border-r border-gray-200 dark:border-slate-700">
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Hoàn tác (Ctrl+Z)"
          className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-slate-700 disabled:opacity-30 text-gray-700 dark:text-slate-300"
        >
          <Undo className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Làm lại (Ctrl+Y)"
          className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-slate-700 disabled:opacity-30 text-gray-700 dark:text-slate-300"
        >
          <Redo className="w-4 h-4" />
        </button>
      </div>

      {/* Group 2: Headings */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-gray-200 dark:border-slate-700">
        <button
          type="button"
          onClick={() => editor.chain().focus().setParagraph().run()}
          title="Đoạn văn (Normal)"
          className={`px-2 py-1 text-xs font-semibold rounded ${
            editor.isActive("paragraph") && !editor.isActive("heading")
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          P
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          title="Tiêu đề 1 (H1)"
          className={`p-1.5 rounded ${
            editor.isActive("heading", { level: 1 })
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <Heading1 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          title="Tiêu đề 2 (H2)"
          className={`p-1.5 rounded ${
            editor.isActive("heading", { level: 2 })
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <Heading2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          title="Tiêu đề 3 (H3)"
          className={`p-1.5 rounded ${
            editor.isActive("heading", { level: 3 })
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <Heading3 className="w-4 h-4" />
        </button>
      </div>

      {/* Group 3: Text Formatting (Bold, Italic, Underline, Strike) */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-gray-200 dark:border-slate-700">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="In đậm (Ctrl+B)"
          className={`p-1.5 rounded ${
            editor.isActive("bold")
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="In nghiêng (Ctrl+I)"
          className={`p-1.5 rounded ${
            editor.isActive("italic")
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          title="Gạch chân (Ctrl+U)"
          className={`p-1.5 rounded ${
            editor.isActive("underline")
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <UnderlineIcon className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          title="Gạch ngang"
          className={`p-1.5 rounded ${
            editor.isActive("strike")
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <Strikethrough className="w-4 h-4" />
        </button>
      </div>

      {/* Group 4: Text Align */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-gray-200 dark:border-slate-700">
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          title="Căn trái"
          className={`p-1.5 rounded ${
            editor.isActive({ textAlign: "left" })
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <AlignLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          title="Căn giữa"
          className={`p-1.5 rounded ${
            editor.isActive({ textAlign: "center" })
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <AlignCenter className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
          title="Căn phải"
          className={`p-1.5 rounded ${
            editor.isActive({ textAlign: "right" })
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <AlignRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
          title="Căn đều hai bên"
          className={`p-1.5 rounded ${
            editor.isActive({ textAlign: "justify" })
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <AlignJustify className="w-4 h-4" />
        </button>
      </div>

      {/* Group 5: Colors & Highlights */}
      <div className="flex items-center gap-1 px-1.5 border-r border-gray-200 dark:border-slate-700 relative">
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowColorPicker(!showColorPicker);
              setShowHighlightPicker(false);
            }}
            title="Màu chữ"
            className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300 flex items-center gap-1"
          >
            <Palette className="w-4 h-4" />
          </button>
          {showColorPicker && (
            <div className="absolute top-full left-0 mt-1 p-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg z-30 flex flex-col gap-1 w-32">
              {colors.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => {
                    if (c.value === "inherit") {
                      editor.chain().focus().unsetColor().run();
                    } else {
                      editor.chain().focus().setColor(c.value).run();
                    }
                    setShowColorPicker(false);
                  }}
                  className="flex items-center gap-2 px-2 py-1 text-xs hover:bg-gray-100 dark:hover:bg-slate-800 rounded text-left"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-gray-300"
                    style={{ backgroundColor: c.value === "inherit" ? "currentColor" : c.value }}
                  />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowHighlightPicker(!showHighlightPicker);
              setShowColorPicker(false);
            }}
            title="Tô màu nền (Highlight)"
            className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300 flex items-center gap-1"
          >
            <Highlighter className="w-4 h-4" />
          </button>
          {showHighlightPicker && (
            <div className="absolute top-full left-0 mt-1 p-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg z-30 flex flex-col gap-1 w-32">
              {highlights.map((h) => (
                <button
                  key={h.value}
                  type="button"
                  onClick={() => {
                    if (!h.value) {
                      editor.chain().focus().unsetHighlight().run();
                    } else {
                      editor.chain().focus().toggleHighlight({ color: h.value }).run();
                    }
                    setShowHighlightPicker(false);
                  }}
                  className="flex items-center gap-2 px-2 py-1 text-xs hover:bg-gray-100 dark:hover:bg-slate-800 rounded text-left"
                >
                  <span
                    className="w-3.5 h-3.5 rounded border border-gray-300"
                    style={{ backgroundColor: h.value || "transparent" }}
                  />
                  <span>{h.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Group 6: Lists & Blocks */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-gray-200 dark:border-slate-700">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Danh sách dấu chấm"
          className={`p-1.5 rounded ${
            editor.isActive("bulletList")
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="Danh sách số thứ tự"
          className={`p-1.5 rounded ${
            editor.isActive("orderedList")
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          title="Trích dẫn điều luật (Quote)"
          className={`p-1.5 rounded ${
            editor.isActive("blockquote")
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <Quote className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="Đường phân cách (Dòng kẻ)"
          className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>

      {/* Group 7: Link & Image */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-gray-200 dark:border-slate-700">
        <button
          type="button"
          onClick={setLink}
          title="Chèn liên kết"
          className={`p-1.5 rounded ${
            editor.isActive("link")
              ? "bg-[#1E3A8A] text-white dark:bg-blue-600"
              : "hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          }`}
        >
          <LinkIcon className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Tải ảnh lên (Hoặc kéo/thả, dán trực tiếp)"
          className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
        >
          <ImageIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Group 8: Table Tools */}
      <div className="flex items-center gap-0.5 pl-1.5">
        {!isInTable ? (
          <button
            type="button"
            onClick={() =>
              editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
            }
            title="Chèn bảng so sánh luật (3x3)"
            className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300 flex items-center gap-1 text-xs"
          >
            <TableIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Chèn bảng</span>
          </button>
        ) : (
          <div className="flex items-center gap-1 bg-blue-50 dark:bg-slate-700/60 p-1 rounded-md">
            <button
              type="button"
              onClick={() => editor.chain().focus().addRowAfter().run()}
              title="Thêm hàng"
              className="p-1 rounded hover:bg-blue-100 dark:hover:bg-slate-600 text-xs flex items-center gap-0.5"
            >
              <Rows className="w-3.5 h-3.5" /> +Hàng
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().addColumnAfter().run()}
              title="Thêm cột"
              className="p-1 rounded hover:bg-blue-100 dark:hover:bg-slate-600 text-xs flex items-center gap-0.5"
            >
              <Columns className="w-3.5 h-3.5" /> +Cột
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().deleteTable().run()}
              title="Xóa bảng"
              className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-0.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
