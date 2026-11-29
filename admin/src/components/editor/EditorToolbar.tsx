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
  Trash2,
  ArrowUpToLine,
  ArrowDownToLine,
  ArrowLeftToLine,
  ArrowRightToLine,
  Merge,
  Split,
  PaintBucket,
  CornerDownLeft,
  PanelTop,
  PanelLeft,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface EditorToolbarProps {
  editor: Editor | null;
  onImageSelect?: (file: File) => void;
}

export function EditorToolbar({ editor, onImageSelect }: EditorToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showHighlightPicker, setShowHighlightPicker] = useState(false);
  const [showTablePicker, setShowTablePicker] = useState(false);
  const [showCellBgPicker, setShowCellBgPicker] = useState(false);
  const [hoverGrid, setHoverGrid] = useState<{ rows: number; cols: number }>({ rows: 3, cols: 4 });
  const [customRows, setCustomRows] = useState(3);
  const [customCols, setCustomCols] = useState(4);
  const [withHeaderRow, setWithHeaderRow] = useState(true);
  const [mobileToolbarMode, setMobileToolbarMode] = useState<"text" | "table">("table");
  const prevInTableRef = useRef(false);
  const isInTable = Boolean(editor?.isActive("table"));

  useEffect(() => {
    if (isInTable && !prevInTableRef.current) {
      setMobileToolbarMode("table");
    } else if (!isInTable && prevInTableRef.current) {
      setMobileToolbarMode("text");
      setShowCellBgPicker(false);
    }
    prevInTableRef.current = isInTable;
  }, [isInTable]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(event.target as Node)) {
        setShowColorPicker(false);
        setShowHighlightPicker(false);
        setShowTablePicker(false);
        setShowCellBgPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  if (!editor) return null;

  const closeAllPopovers = () => {
    setShowColorPicker(false);
    setShowHighlightPicker(false);
    setShowTablePicker(false);
    setShowCellBgPicker(false);
  };

  // Lập trình cơ chế chuẩn Word: "Tô phần nào - Chỉnh sửa duy nhất phần đó"
  // 1. Canh lề chuẩn Word (Căn trái, giữa, phải, căn đều)
  const handleAlign = (alignment: "left" | "center" | "right" | "justify") => {
    const { selection } = editor.state;
    const { from, to, empty } = selection;

    if (empty || editor.isActive("table")) {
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

    if (empty || editor.isActive("table")) {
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

    if (empty || editor.isActive("table")) {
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

    if (empty || editor.isActive("table")) {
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

  const cellBackgrounds: Array<{ label: string; value: string | null; swatch: string }> = [
    { label: "Mặc định", value: null, swatch: "transparent" },
    { label: "Vàng nhạt", value: "yellow", swatch: "#fef9c3" },
    { label: "Xanh lam", value: "blue", swatch: "#dbeafe" },
    { label: "Xanh lục", value: "green", swatch: "#dcfce7" },
    { label: "Đỏ nhạt", value: "red", swatch: "#fee2e2" },
    { label: "Cam nhạt", value: "amber", swatch: "#ffedd5" },
    { label: "Xám nhạt", value: "slate", swatch: "#f1f5f9" },
  ];

  const insertSmartTable = (rows: number, cols: number, headerRow: boolean) => {
    const safeRows = Math.max(1, Math.min(30, rows));
    const safeCols = Math.max(1, Math.min(15, cols));

    editor
      .chain()
      .focus()
      .insertTable({ rows: safeRows, cols: safeCols, withHeaderRow: headerRow })
      .run();

    // Đảm bảo luôn có đoạn văn bên dưới bảng nếu bảng nằm cuối bài viết
    const { state } = editor;
    const { $from } = state.selection;
    for (let depth = $from.depth; depth > 0; depth--) {
      const node = $from.node(depth);
      if (node.type.name === "table") {
        const afterPos = $from.after(depth);
        if (afterPos >= state.doc.content.size) {
          editor.chain().insertContentAt(afterPos, { type: "paragraph" }).run();
        }
        break;
      }
    }

    closeAllPopovers();
  };

  const exitTableBelow = () => {
    const { state } = editor;
    const { $from } = state.selection;
    for (let depth = $from.depth; depth > 0; depth--) {
      const node = $from.node(depth);
      if (node.type.name === "table") {
        const afterPos = $from.after(depth);
        if (afterPos >= state.doc.content.size) {
          editor
            .chain()
            .focus()
            .insertContentAt(afterPos, { type: "paragraph" })
            .setTextSelection(afterPos + 1)
            .run();
        } else {
          editor
            .chain()
            .focus()
            .setTextSelection(Math.min(afterPos + 1, state.doc.content.size))
            .run();
        }
        return;
      }
    }
  };

  return (
    <div
      ref={toolbarRef}
      className="sticky top-0 z-30 bg-white/95 dark:bg-[#0f1a26]/95 border-b border-gray-200 dark:border-[#1c2a3a] rounded-t-xl backdrop-blur-md shadow-xs transition-all"
    >
      {/* Ẩn input file chọn ảnh */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
        className="hidden"
      />

      {/* Thanh chuyển chế độ gọn trên Mobile (< md) khi con trỏ ở trong bảng */}
      {isInTable && (
        <div className="flex md:hidden items-center justify-between gap-2 px-2.5 py-1 border-b border-gray-100 dark:border-[#1c2a3a] bg-gray-50/90 dark:bg-[#0b131d]">
          <span className="text-[11px] font-medium text-gray-500 dark:text-slate-400">
            Thanh công cụ:
          </span>
          <div className="inline-flex items-center p-0.5 rounded-lg bg-gray-200/70 dark:bg-[#162536]">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                closeAllPopovers();
                setMobileToolbarMode("text");
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                mobileToolbarMode === "text"
                  ? "bg-white dark:bg-[#0f2942] text-[#0f2942] dark:text-[#f4d48b] shadow-2xs"
                  : "text-gray-600 dark:text-slate-400"
              }`}
            >
              Văn bản
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                closeAllPopovers();
                setMobileToolbarMode("table");
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                mobileToolbarMode === "table"
                  ? "bg-[#0f2942] dark:bg-[#c29b38] text-white dark:text-[#080e15] shadow-2xs"
                  : "text-gray-600 dark:text-slate-400"
              }`}
            >
              <TableIcon className="w-3 h-3" />
              <span>Bảng</span>
            </button>
          </div>
        </div>
      )}

      {/* Khung trượt ngang chứa các hàng công cụ */}
      <div className="overflow-x-auto editor-toolbar-scroll [-webkit-overflow-scrolling:touch]">
        <div className="min-w-max flex flex-col divide-y divide-gray-100 dark:divide-[#1c2a3a]/60">
        {/* Nhóm 2 hàng Văn bản: luôn hiện trên PC (Cách A), ẩn khi chọn tab Bảng trên Mobile (Cách B) */}
        <div
          className={
            isInTable && mobileToolbarMode === "table"
              ? "hidden md:flex md:flex-col md:divide-y md:divide-gray-100 md:dark:divide-[#1c2a3a]/60"
              : "flex flex-col divide-y divide-gray-100 dark:divide-[#1c2a3a]/60"
          }
        >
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
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              const next = !showColorPicker;
              closeAllPopovers();
              setShowColorPicker(next);
            }}
            title="Màu chữ"
            className={`p-1.5 rounded flex items-center gap-1 transition-colors ${
              showColorPicker
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <Palette className="w-4 h-4" />
          </button>

          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              const next = !showHighlightPicker;
              closeAllPopovers();
              setShowHighlightPicker(next);
            }}
            title="Tô màu nền (Highlight)"
            className={`p-1.5 rounded flex items-center gap-1 transition-colors ${
              showHighlightPicker
                ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
            }`}
          >
            <Highlighter className="w-4 h-4" />
          </button>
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

        {/* Group 8: Table Creator */}
        <div className="flex items-center gap-0.5 pl-1.5 shrink-0">
          {!isInTable ? (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                const next = !showTablePicker;
                closeAllPopovers();
                setShowTablePicker(next);
              }}
              title="Chèn bảng (chọn số hàng x cột)"
              className={`p-1.5 rounded flex items-center gap-1 text-xs transition-colors ${
                showTablePicker
                  ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                  : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
              }`}
            >
              <TableIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Chèn bảng</span>
            </button>
          ) : (
            <span className="px-2 py-1 rounded bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-[11px] font-semibold flex items-center gap-1">
              <TableIcon className="w-3.5 h-3.5" /> Đang sửa bảng
            </span>
          )}
        </div>
      </div>
      </div>

      {/* ==================== 2 HÀNG CÔNG CỤ BẢNG CHUẨN EXCEL (PC: LUÔN HIỆN | MOBILE: TAB BẢNG) ==================== */}
      {isInTable && (
        <div
          className={
            mobileToolbarMode === "table"
              ? "flex flex-col divide-y divide-blue-100 dark:divide-[#1c2a3a]/80 bg-blue-50/70 dark:bg-[#132234] text-xs"
              : "hidden md:flex md:flex-col md:divide-y md:divide-blue-100 md:dark:divide-[#1c2a3a]/80 bg-blue-50/70 dark:bg-[#132234] text-xs"
          }
        >
          {/* HÀNG BẢNG 1: THAO TÁC HÀNG & CỘT */}
          <div className="flex items-center gap-1 p-1.5 shrink-0">
            {/* Nhóm Hàng */}
            <div className="flex items-center gap-0.5 pr-1.5 border-r border-blue-200 dark:border-[#1c2a3a] shrink-0">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().addRowBefore().run();
                }}
                title="Thêm 1 hàng phía trên"
                className="px-1.5 py-1 rounded hover:bg-blue-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-200 flex items-center gap-1 transition-colors"
              >
                <ArrowUpToLine className="w-3.5 h-3.5 text-blue-600 dark:text-[#f4d48b]" />
                <span>+Hàng trên</span>
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().addRowAfter().run();
                }}
                title="Thêm 1 hàng phía dưới"
                className="px-1.5 py-1 rounded hover:bg-blue-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-200 flex items-center gap-1 transition-colors"
              >
                <ArrowDownToLine className="w-3.5 h-3.5 text-blue-600 dark:text-[#f4d48b]" />
                <span>+Hàng dưới</span>
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().deleteRow().run();
                }}
                title="Xóa hàng hiện tại"
                className="px-1.5 py-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center gap-1 transition-colors"
              >
                <span>Xóa hàng</span>
              </button>
            </div>

            {/* Nhóm Cột */}
            <div className="flex items-center gap-0.5 pl-1.5 shrink-0">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().addColumnBefore().run();
                }}
                title="Thêm 1 cột bên trái"
                className="px-1.5 py-1 rounded hover:bg-blue-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-200 flex items-center gap-1 transition-colors"
              >
                <ArrowLeftToLine className="w-3.5 h-3.5 text-blue-600 dark:text-[#f4d48b]" />
                <span>+Cột trái</span>
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().addColumnAfter().run();
                }}
                title="Thêm 1 cột bên phải"
                className="px-1.5 py-1 rounded hover:bg-blue-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-200 flex items-center gap-1 transition-colors"
              >
                <ArrowRightToLine className="w-3.5 h-3.5 text-blue-600 dark:text-[#f4d48b]" />
                <span>+Cột phải</span>
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().deleteColumn().run();
                }}
                title="Xóa cột hiện tại"
                className="px-1.5 py-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center gap-1 transition-colors"
              >
                <span>Xóa cột</span>
              </button>
            </div>
          </div>

          {/* HÀNG BẢNG 2: ĐỊNH DẠNG Ô, TIÊU ĐỀ & BẢNG */}
          <div className="flex items-center gap-1 p-1.5 shrink-0">
            {/* Nhóm Gộp / Tách ô */}
            <div className="flex items-center gap-0.5 pr-1.5 border-r border-blue-200 dark:border-[#1c2a3a] shrink-0">
              <button
                type="button"
                disabled={!editor.can().mergeCells()}
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().mergeCells().run();
                }}
                title="Gộp các ô đang quét chọn"
                className="px-1.5 py-1 rounded hover:bg-blue-100 dark:hover:bg-[#1c2a3a] disabled:opacity-35 text-gray-700 dark:text-slate-200 flex items-center gap-1 transition-colors"
              >
                <Merge className="w-3.5 h-3.5" />
                <span>Gộp ô</span>
              </button>
              <button
                type="button"
                disabled={!editor.can().splitCell()}
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().splitCell().run();
                }}
                title="Tách ô đã gộp"
                className="px-1.5 py-1 rounded hover:bg-blue-100 dark:hover:bg-[#1c2a3a] disabled:opacity-35 text-gray-700 dark:text-slate-200 flex items-center gap-1 transition-colors"
              >
                <Split className="w-3.5 h-3.5" />
                <span>Tách ô</span>
              </button>
            </div>

            {/* Nhóm Tiêu đề & Màu nền ô */}
            <div className="flex items-center gap-0.5 px-1.5 border-r border-blue-200 dark:border-[#1c2a3a] shrink-0">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().toggleHeaderRow().run();
                }}
                title="Bật/tắt hàng tiêu đề"
                className="px-1.5 py-1 rounded hover:bg-blue-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-200 flex items-center gap-1 transition-colors"
              >
                <PanelTop className="w-3.5 h-3.5" />
                <span>Dòng TĐ</span>
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().toggleHeaderColumn().run();
                }}
                title="Bật/tắt cột tiêu đề"
                className="px-1.5 py-1 rounded hover:bg-blue-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-200 flex items-center gap-1 transition-colors"
              >
                <PanelLeft className="w-3.5 h-3.5" />
                <span>Cột TĐ</span>
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  const next = !showCellBgPicker;
                  closeAllPopovers();
                  setShowCellBgPicker(next);
                }}
                title="Tô màu nền ô"
                className={`px-1.5 py-1 rounded flex items-center gap-1 transition-colors ${
                  showCellBgPicker
                    ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
                    : "hover:bg-blue-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-200"
                }`}
              >
                <PaintBucket className="w-3.5 h-3.5" />
                <span>Màu ô</span>
              </button>
            </div>

            {/* Nhóm Thoát & Xóa bảng */}
            <div className="flex items-center gap-0.5 pl-1.5 shrink-0">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  exitTableBelow();
                }}
                title="Chèn dòng văn bản ngay bên dưới bảng"
                className="px-1.5 py-1 rounded hover:bg-blue-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-200 flex items-center gap-1 transition-colors"
              >
                <CornerDownLeft className="w-3.5 h-3.5" />
                <span>Viết dưới bảng</span>
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  editor.chain().focus().deleteTable().run();
                  closeAllPopovers();
                }}
                title="Xóa toàn bộ bảng"
                className="px-1.5 py-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa bảng</span>
              </button>
            </div>
          </div>
        </div>
      )}
        </div>
      </div>

      {/* ==================== KHUNG CHỌN MỞ RỘNG (KHÔNG BỊ CẮT BỞI THANH CUỘN) ==================== */}
      {(showColorPicker || showHighlightPicker || showTablePicker || (showCellBgPicker && isInTable)) && (
        <div className="border-t border-gray-100 dark:border-[#1c2a3a] bg-gray-50/95 dark:bg-[#0b131d] px-3 py-2.5 flex flex-wrap items-center gap-2 text-xs">
          {showColorPicker && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-gray-600 dark:text-slate-300 mr-1">Màu chữ:</span>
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
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-[#0f1a26] border border-gray-200 dark:border-[#1c2a3a] hover:bg-gray-100 dark:hover:bg-[#1c2a3a] rounded-md transition-colors"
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

          {showHighlightPicker && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-gray-600 dark:text-slate-300 mr-1">Tô sáng chữ:</span>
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
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-[#0f1a26] border border-gray-200 dark:border-[#1c2a3a] hover:bg-gray-100 dark:hover:bg-[#1c2a3a] rounded-md transition-colors"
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

          {showCellBgPicker && isInTable && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-gray-600 dark:text-slate-300 mr-1">Màu nền ô bảng:</span>
              {cellBackgrounds.map((bg) => (
                <button
                  key={bg.label}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    editor.chain().focus().setCellAttribute("cellBg", bg.value).run();
                    setShowCellBgPicker(false);
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-[#0f1a26] border border-gray-200 dark:border-[#1c2a3a] hover:bg-gray-100 dark:hover:bg-[#1c2a3a] rounded-md transition-colors"
                >
                  <span
                    className="w-3.5 h-3.5 rounded border border-gray-300 dark:border-slate-600"
                    style={{ backgroundColor: bg.swatch }}
                  />
                  <span>{bg.label}</span>
                </button>
              ))}
            </div>
          )}

          {showTablePicker && !isInTable && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full">
              {/* Lưới chọn nhanh 6x6 (PC & Tablet) */}
              <div className="flex flex-col gap-1.5">
                <span className="font-semibold text-gray-700 dark:text-slate-200">
                  Chọn nhanh ({hoverGrid.rows} hàng × {hoverGrid.cols} cột):
                </span>
                <div className="grid grid-cols-6 gap-1 w-fit p-1.5 bg-white dark:bg-[#0f1a26] border border-gray-200 dark:border-[#1c2a3a] rounded-lg">
                  {Array.from({ length: 6 }).map((_, rIdx) =>
                    Array.from({ length: 6 }).map((__, cIdx) => {
                      const r = rIdx + 1;
                      const c = cIdx + 1;
                      const active = r <= hoverGrid.rows && c <= hoverGrid.cols;
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          onMouseEnter={() => setHoverGrid({ rows: r, cols: c })}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            insertSmartTable(r, c, withHeaderRow);
                          }}
                          title={`Chèn bảng ${r} hàng × ${c} cột`}
                          className={`w-5 h-5 rounded-xs border transition-colors ${
                            active
                              ? "bg-[#0f2942] border-[#0f2942] dark:bg-[#c29b38] dark:border-[#c29b38]"
                              : "bg-gray-100 border-gray-300 dark:bg-[#1c2a3a] dark:border-slate-600"
                          }`}
                        />
                      );
                    })
                  )}
                </div>
              </div>

              {/* Nhập số lượng tùy chỉnh (Thân thiện Mobile & Bảng nhiều cột) */}
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-1.5 text-gray-700 dark:text-slate-200">
                  <span>Hàng:</span>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={customRows}
                    onChange={(e) => setCustomRows(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
                    className="w-14 px-2 py-1 rounded border border-gray-300 dark:border-[#1c2a3a] bg-white dark:bg-[#0f1a26] text-center"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-gray-700 dark:text-slate-200">
                  <span>Cột:</span>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={customCols}
                    onChange={(e) => setCustomCols(Math.max(1, Math.min(15, Number(e.target.value) || 1)))}
                    className="w-14 px-2 py-1 rounded border border-gray-300 dark:border-[#1c2a3a] bg-white dark:bg-[#0f1a26] text-center"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-gray-700 dark:text-slate-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={withHeaderRow}
                    onChange={(e) => setWithHeaderRow(e.target.checked)}
                    className="rounded border-gray-300 dark:border-slate-600"
                  />
                  <span>Hàng tiêu đề</span>
                </label>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    insertSmartTable(customRows, customCols, withHeaderRow);
                  }}
                  className="px-3 py-1.5 rounded-md bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15] font-semibold hover:opacity-90 transition-opacity"
                >
                  Tạo bảng {customRows}×{customCols}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
