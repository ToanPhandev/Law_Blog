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

  // Lập trình cơ chế chuẩn Word: "Tô phần nào - Chỉnh sửa duy nhất phần đó"
  // 1. Canh lề chuẩn Word (Căn trái, giữa, phải, căn đều)
  const handleAlign = (alignment: "left" | "center" | "right" | "justify") => {
    const { selection } = editor.state;
    const { from, to, empty } = selection;

    if (empty) {
      editor.chain().focus().setTextAlign(alignment).run();
      return;
    }

    const $from = selection.$from;
    const $to = selection.$to;
    const isSameParent = $from.sameParent($to);

    // Nếu người dùng chỉ bôi đen 1 phần hoặc 1 dòng trong đoạn văn bản
    if (isSameParent && $from.parent.isTextblock) {
      const parentStart = $from.start();
      const parentEnd = $from.end();
      const isPartial = from > parentStart || to < parentEnd;

      if (isPartial) {
        // Tách khối độc lập tại đầu và cuối vùng bôi đen, sau đó căn lề riêng cho khối đó
        editor
          .chain()
          .focus()
          .command(({ tr, dispatch }) => {
            let newTr = tr;
            if (to < parentEnd) {
              newTr = newTr.split(to);
            }
            if (from > parentStart) {
              newTr = newTr.split(from);
            }
            if (dispatch) dispatch(newTr);
            return true;
          })
          .setTextAlign(alignment)
          .run();
        return;
      }
    }

    editor.chain().focus().setTextAlign(alignment).run();
  };

  // 2. Tiêu đề chuẩn Word: Tô 1 câu/dòng thì chỉ dòng đó biến thành Heading
  const handleHeading = (level: 1 | 2 | 3) => {
    const { selection } = editor.state;
    const { from, to, empty } = selection;

    if (empty) {
      editor.chain().focus().toggleHeading({ level }).run();
      return;
    }

    const $from = selection.$from;
    const $to = selection.$to;
    const isSameParent = $from.sameParent($to);

    if (isSameParent && $from.parent.isTextblock) {
      const parentStart = $from.start();
      const parentEnd = $from.end();
      const isPartial = from > parentStart || to < parentEnd;

      if (isPartial) {
        editor
          .chain()
          .focus()
          .command(({ tr, dispatch }) => {
            let newTr = tr;
            if (to < parentEnd) {
              newTr = newTr.split(to);
            }
            if (from > parentStart) {
              newTr = newTr.split(from);
            }
            if (dispatch) dispatch(newTr);
            return true;
          })
          .toggleHeading({ level })
          .run();
        return;
      }
    }

    editor.chain().focus().toggleHeading({ level }).run();
  };

  // 3. Danh sách (Bullets & Numbering)
  const handleList = (type: "bullet" | "ordered") => {
    const { selection } = editor.state;
    const { from, to, empty } = selection;

    if (empty) {
      if (type === "bullet") editor.chain().focus().toggleBulletList().run();
      else editor.chain().focus().toggleOrderedList().run();
      return;
    }

    const $from = selection.$from;
    const $to = selection.$to;
    const isSameParent = $from.sameParent($to);

    if (isSameParent && $from.parent.isTextblock) {
      const parentStart = $from.start();
      const parentEnd = $from.end();
      const isPartial = from > parentStart || to < parentEnd;

      if (isPartial) {
        editor
          .chain()
          .focus()
          .command(({ tr, dispatch }) => {
            let newTr = tr;
            if (to < parentEnd) {
              newTr = newTr.split(to);
            }
            if (from > parentStart) {
              newTr = newTr.split(from);
            }
            if (dispatch) dispatch(newTr);
            return true;
          })
          .run();
      }
    }

    if (type === "bullet") editor.chain().focus().toggleBulletList().run();
    else editor.chain().focus().toggleOrderedList().run();
  };

  // 4. Trích dẫn điều luật (Quote)
  const handleBlockquote = () => {
    const { selection } = editor.state;
    const { from, to, empty } = selection;

    if (empty) {
      editor.chain().focus().toggleBlockquote().run();
      return;
    }

    const $from = selection.$from;
    const $to = selection.$to;
    const isSameParent = $from.sameParent($to);

    if (isSameParent && $from.parent.isTextblock) {
      const parentStart = $from.start();
      const parentEnd = $from.end();
      const isPartial = from > parentStart || to < parentEnd;

      if (isPartial) {
        editor
          .chain()
          .focus()
          .command(({ tr, dispatch }) => {
            let newTr = tr;
            if (to < parentEnd) {
              newTr = newTr.split(to);
            }
            if (from > parentStart) {
              newTr = newTr.split(from);
            }
            if (dispatch) dispatch(newTr);
            return true;
          })
          .run();
      }
    }

    editor.chain().focus().toggleBlockquote().run();
  };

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
    { label: "Navy", value: "#0F2942" },
    { label: "Vàng kim", value: "#C29B38" },
    { label: "Đỏ", value: "#DC2626" },
    { label: "Xanh lá", value: "#16A34A" },
  ];

  const highlights = [
    { label: "Bỏ highlight", value: "" },
    { label: "Vàng", value: "#fef08a" },
    { label: "Xanh lục", value: "#bbf7d0" },
    { label: "Xanh lam", value: "#bfdbfe" },
    { label: "Hồng", value: "#fbcfe8" },
    { label: "Cam", value: "#fed7aa" },
  ];

  const isInTable = editor.isActive("table");

  return (
    <div className="sticky top-0 z-30 bg-white/95 dark:bg-[#0f1a26]/95 border-b border-gray-200 dark:border-[#1c2a3a] rounded-t-xl backdrop-blur-md shadow-xs transition-all overflow-x-auto scrollbar-thin">
      {/* Ẩn input file chọn ảnh */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
        className="hidden"
      />

      {/* Khung chứa 2 hàng công cụ trượt đồng thời với nhau */}
      <div className="min-w-max flex flex-col divide-y divide-gray-100 dark:divide-[#1c2a3a]/60">
        {/* ==================== HÀNG 1: CẤU TRÚC VĂN BẢN, TIÊU ĐỀ & ĐỊNH DẠNG CHỮ ==================== */}
        <div className="flex items-center gap-1 p-1.5 shrink-0">
        {/* Group 1: Undo / Redo */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-gray-200 dark:border-[#1c2a3a] shrink-0">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              editor.chain().focus().undo().run();
            }}
            disabled={!editor.can().undo()}
            title="Hoàn tác (Ctrl+Z)"
            className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-[#1c2a3a] disabled:opacity-30 text-gray-700 dark:text-slate-300 transition-colors"
          >
            <Undo className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              editor.chain().focus().redo().run();
            }}
            disabled={!editor.can().redo()}
            title="Làm lại (Ctrl+Y)"
            className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-[#1c2a3a] disabled:opacity-30 text-gray-700 dark:text-slate-300 transition-colors"
          >
            <Redo className="w-4 h-4" />
          </button>
        </div>

        {/* Group 2: Headings chuẩn Word */}
        <div className="flex items-center gap-0.5 px-1.5 border-r border-gray-200 dark:border-[#1c2a3a] shrink-0">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              editor.chain().focus().setParagraph().run();
            }}
            title="Đoạn văn thường (Normal)"
            className={`px-2 py-1 text-xs font-semibold rounded transition-colors ${
              editor.isActive("paragraph") && !editor.isActive("heading")
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            P
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleHeading(1);
            }}
            title="Tiêu đề 1 (H1)"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive("heading", { level: 1 })
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <Heading1 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleHeading(2);
            }}
            title="Tiêu đề 2 (H2)"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive("heading", { level: 2 })
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleHeading(3);
            }}
            title="Tiêu đề 3 (H3)"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive("heading", { level: 3 })
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <Heading3 className="w-4 h-4" />
          </button>
        </div>

        {/* Group 3: Text Formatting (Bold, Italic, Underline, Strike) */}
        <div className="flex items-center gap-0.5 px-1.5 border-r border-gray-200 dark:border-[#1c2a3a] shrink-0">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              editor.chain().focus().toggleBold().run();
            }}
            title="In đậm (Ctrl+B)"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive("bold")
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15] font-bold"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              editor.chain().focus().toggleItalic().run();
            }}
            title="In nghiêng (Ctrl+I)"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive("italic")
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15] font-bold"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              editor.chain().focus().toggleUnderline().run();
            }}
            title="Gạch chân (Ctrl+U)"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive("underline")
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15] font-bold"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <UnderlineIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              editor.chain().focus().toggleStrike().run();
            }}
            title="Gạch ngang"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive("strike")
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15] font-bold"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <Strikethrough className="w-4 h-4" />
          </button>
        </div>

        {/* Group 5: Colors & Highlights */}
        <div className="flex items-center gap-1 px-1.5 relative shrink-0">
          <div className="relative">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                setShowColorPicker(!showColorPicker);
                setShowHighlightPicker(false);
              }}
              title="Màu chữ"
              className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300 flex items-center gap-1 transition-colors"
            >
              <Palette className="w-4 h-4" />
            </button>
            {showColorPicker && (
              <div className="absolute top-full left-0 mt-1 p-2 bg-white dark:bg-[#0f1a26] border border-gray-200 dark:border-[#1c2a3a] rounded-lg shadow-xl z-50 flex flex-col gap-1 w-32">
                {colors.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      if (c.value === "inherit") {
                        editor.chain().focus().unsetColor().run();
                      } else {
                        editor.chain().focus().setColor(c.value).run();
                      }
                      setShowColorPicker(false);
                    }}
                    className="flex items-center gap-2 px-2 py-1 text-xs hover:bg-gray-100 dark:hover:bg-[#1c2a3a] rounded text-left transition-colors"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-gray-300 dark:border-slate-600"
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
              onMouseDown={(e) => {
                e.preventDefault();
                setShowHighlightPicker(!showHighlightPicker);
                setShowColorPicker(false);
              }}
              title="Tô màu nền (Highlight)"
              className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300 flex items-center gap-1 transition-colors"
            >
              <Highlighter className="w-4 h-4" />
            </button>
            {showHighlightPicker && (
              <div className="absolute top-full left-0 mt-1 p-2 bg-white dark:bg-[#0f1a26] border border-gray-200 dark:border-[#1c2a3a] rounded-lg shadow-xl z-50 flex flex-col gap-1 w-32">
                {highlights.map((h) => (
                  <button
                    key={h.value}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      if (!h.value) {
                        editor.chain().focus().unsetHighlight().run();
                      } else {
                        editor.chain().focus().toggleHighlight({ color: h.value }).run();
                      }
                      setShowHighlightPicker(false);
                    }}
                    className="flex items-center gap-2 px-2 py-1 text-xs hover:bg-gray-100 dark:hover:bg-[#1c2a3a] rounded text-left transition-colors"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded border border-gray-300 dark:border-slate-600"
                      style={{ backgroundColor: h.value || "transparent" }}
                    />
                    <span>{h.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ==================== HÀNG 2: CĂN LỀ, DANH SÁCH, ĐA PHƯƠNG TIỆN & BẢNG ==================== */}
      <div className="flex items-center gap-1 p-1.5 shrink-0">
        {/* Group 4: Text Align chuẩn Word */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-gray-200 dark:border-[#1c2a3a] shrink-0">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleAlign("left");
            }}
            title="Căn trái"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive({ textAlign: "left" })
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <AlignLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleAlign("center");
            }}
            title="Căn giữa"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive({ textAlign: "center" })
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <AlignCenter className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleAlign("right");
            }}
            title="Căn phải"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive({ textAlign: "right" })
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <AlignRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleAlign("justify");
            }}
            title="Căn đều hai bên"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive({ textAlign: "justify" })
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <AlignJustify className="w-4 h-4" />
          </button>
        </div>

        {/* Group 6: Lists & Blocks */}
        <div className="flex items-center gap-0.5 px-1.5 border-r border-gray-200 dark:border-[#1c2a3a] shrink-0">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleList("bullet");
            }}
            title="Danh sách dấu chấm"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive("bulletList")
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleList("ordered");
            }}
            title="Danh sách số thứ tự"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive("orderedList")
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleBlockquote();
            }}
            title="Trích dẫn điều luật (Quote)"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive("blockquote")
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              editor.chain().focus().setHorizontalRule().run();
            }}
            title="Đường phân cách (Dòng kẻ)"
            className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300 transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        {/* Group 7: Link & Image */}
        <div className="flex items-center gap-0.5 px-1.5 border-r border-gray-200 dark:border-[#1c2a3a] shrink-0">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              setLink();
            }}
            title="Chèn liên kết"
            className={`p-1.5 rounded transition-colors ${
              editor.isActive("link")
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <LinkIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              fileInputRef.current?.click();
            }}
            title="Tải ảnh lên (Hoặc kéo/thả, dán trực tiếp)"
            className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300 transition-colors"
          >
            <ImageIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Group 8: Table Tools */}
        <div className="flex items-center gap-0.5 pl-1.5 shrink-0">
          {!isInTable ? (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
              }}
              title="Chèn bảng so sánh luật (3x3)"
              className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300 flex items-center gap-1 text-xs transition-colors"
            >
              <TableIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Chèn bảng</span>
            </button>
          ) : (
            <div className="flex items-center gap-1 bg-blue-50 dark:bg-[#1c2a3a]/80 p-1 rounded-md">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().addRowAfter().run();
                }}
                title="Thêm hàng"
                className="p-1 rounded hover:bg-blue-100 dark:hover:bg-[#1c2a3a] text-xs flex items-center gap-0.5"
              >
                <Rows className="w-3.5 h-3.5" /> +Hàng
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().addColumnAfter().run();
                }}
                title="Thêm cột"
                className="p-1 rounded hover:bg-blue-100 dark:hover:bg-[#1c2a3a] text-xs flex items-center gap-0.5"
              >
                <Columns className="w-3.5 h-3.5" /> +Cột
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().deleteTable().run();
                }}
                title="Xóa bảng"
                className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-0.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
