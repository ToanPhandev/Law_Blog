"use client";

import { useEffect, useState, useRef } from "react";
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
  Link as LinkIcon,
  Palette,
  Highlighter,
} from "lucide-react";

interface EditorBubbleMenuProps {
  editor: Editor | null;
}

export function EditorBubbleMenu({ editor }: EditorBubbleMenuProps) {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const [showColor, setShowColor] = useState(false);
  const [showHighlight, setShowHighlight] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!editor) return;

    const updateMenuPosition = () => {
      const { state, view } = editor;
      const { selection } = state;

      // Chỉ hiện khi người dùng bôi đen (tô) văn bản (selection không rỗng)
      // Ẩn khi đang quét chọn nhiều ô bảng (CellSelection) để không che mặt bảng
      if (selection.empty || !view.hasFocus() || "$anchorCell" in selection) {
        setPosition(null);
        setShowColor(false);
        setShowHighlight(false);
        return;
      }

      // Lấy toạ độ của vùng văn bản vừa được tô
      const { from, to } = selection;
      const start = view.coordsAtPos(from);
      const end = view.coordsAtPos(to);

      const editorWrapper = view.dom.closest(".tiptap-editor-container") || view.dom;
      const wrapperRect = editorWrapper.getBoundingClientRect();

      // Tính toạ độ căn giữa phía trên vùng bôi đen
      const left = (start.left + end.right) / 2 - wrapperRect.left;
      const top = Math.min(start.top, end.top) - wrapperRect.top - 48; // 48px phía trên

      setPosition({
        top: Math.max(8, top),
        left: Math.max(160, Math.min(left, wrapperRect.width - 160)),
      });
    };

    editor.on("selectionUpdate", updateMenuPosition);
    editor.on("focus", updateMenuPosition);
    editor.on("blur", () => {
      // Cho một khoảng trễ nhỏ để tránh ẩn khi click menu
      setTimeout(() => {
        if (!document.activeElement?.closest(".bubble-menu-wrapper")) {
          setPosition(null);
        }
      }, 150);
    });

    return () => {
      editor.off("selectionUpdate", updateMenuPosition);
      editor.off("focus", updateMenuPosition);
    };
  }, [editor]);

  if (!editor || !position) return null;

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
          .setTextAlign(alignment)
          .run();
        return;
      }
    }

    editor.chain().focus().setTextAlign(alignment).run();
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

  const colors = [
    { label: "Mặc định", value: "inherit" },
    { label: "Đen", value: "#111827" },
    { label: "Navy", value: "#0F2942" },
    { label: "Vàng kim", value: "#C29B38" },
    { label: "Đỏ", value: "#DC2626" },
    { label: "Xanh lá", value: "#16A34A" },
  ];

  const highlights = [
    { label: "Bỏ", value: "" },
    { label: "Vàng", value: "#fef08a" },
    { label: "Xanh lục", value: "#bbf7d0" },
    { label: "Xanh lam", value: "#bfdbfe" },
    { label: "Hồng", value: "#fbcfe8" },
    { label: "Cam", value: "#fed7aa" },
  ];

  return (
    <div
      ref={menuRef}
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`,
        transform: "translateX(-50%)",
      }}
      className="bubble-menu-wrapper absolute z-40 flex items-center gap-0.5 p-1 bg-white/95 dark:bg-[#0f1a26]/95 border border-gray-200 dark:border-[#1c2a3a] rounded-xl shadow-lg backdrop-blur-md animate-in fade-in zoom-in-95 duration-150 transition-all select-none"
    >
      {/* Kiểu chữ */}
      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          editor.chain().focus().toggleBold().run();
        }}
        title="In đậm (Ctrl+B)"
        className={`p-1.5 rounded-lg text-xs transition-colors ${
          editor.isActive("bold")
            ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15] font-bold"
            : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
        }`}
      >
        <Bold className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          editor.chain().focus().toggleItalic().run();
        }}
        title="In nghiêng (Ctrl+I)"
        className={`p-1.5 rounded-lg text-xs transition-colors ${
          editor.isActive("italic")
            ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15] font-bold"
            : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
        }`}
      >
        <Italic className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          editor.chain().focus().toggleUnderline().run();
        }}
        title="Gạch chân (Ctrl+U)"
        className={`p-1.5 rounded-lg text-xs transition-colors ${
          editor.isActive("underline")
            ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15] font-bold"
            : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
        }`}
      >
        <UnderlineIcon className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          editor.chain().focus().toggleStrike().run();
        }}
        title="Gạch ngang"
        className={`p-1.5 rounded-lg text-xs transition-colors ${
          editor.isActive("strike")
            ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15] font-bold"
            : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
        }`}
      >
        <Strikethrough className="w-3.5 h-3.5" />
      </button>

      <span className="w-px h-4 bg-gray-200 dark:bg-[#1c2a3a] mx-0.5" />

      {/* Căn lề chuẩn Word */}
      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          handleAlign("left");
        }}
        title="Căn trái"
        className={`p-1.5 rounded-lg text-xs transition-colors ${
          editor.isActive({ textAlign: "left" })
            ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
            : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
        }`}
      >
        <AlignLeft className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          handleAlign("center");
        }}
        title="Căn giữa"
        className={`p-1.5 rounded-lg text-xs transition-colors ${
          editor.isActive({ textAlign: "center" })
            ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
            : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
        }`}
      >
        <AlignCenter className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          handleAlign("right");
        }}
        title="Căn phải"
        className={`p-1.5 rounded-lg text-xs transition-colors ${
          editor.isActive({ textAlign: "right" })
            ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
            : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
        }`}
      >
        <AlignRight className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          handleAlign("justify");
        }}
        title="Căn đều hai bên"
        className={`p-1.5 rounded-lg text-xs transition-colors ${
          editor.isActive({ textAlign: "justify" })
            ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
            : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
        }`}
      >
        <AlignJustify className="w-3.5 h-3.5" />
      </button>

      <span className="w-px h-4 bg-gray-200 dark:bg-[#1c2a3a] mx-0.5" />

      {/* Màu chữ */}
      <div className="relative">
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            setShowColor(!showColor);
            setShowHighlight(false);
          }}
          title="Màu chữ"
          className="p-1.5 rounded-lg text-xs hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300 transition-colors"
        >
          <Palette className="w-3.5 h-3.5" />
        </button>
        {showColor && (
          <div className="absolute top-full left-0 mt-1 p-1.5 bg-white dark:bg-[#0f1a26] border border-gray-200 dark:border-[#1c2a3a] rounded-lg shadow-xl z-50 flex flex-col gap-1 w-28">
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
                  setShowColor(false);
                }}
                className="flex items-center gap-1.5 px-2 py-1 text-xs hover:bg-gray-100 dark:hover:bg-[#1c2a3a] rounded text-left"
              >
                <span
                  className="w-3 h-3 rounded-full border border-gray-300 dark:border-slate-600 shrink-0"
                  style={{ backgroundColor: c.value === "inherit" ? "currentColor" : c.value }}
                />
                <span className="text-[11px] truncate">{c.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Highlight */}
      <div className="relative">
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            setShowHighlight(!showHighlight);
            setShowColor(false);
          }}
          title="Tô sáng (Highlight)"
          className="p-1.5 rounded-lg text-xs hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300 transition-colors"
        >
          <Highlighter className="w-3.5 h-3.5" />
        </button>
        {showHighlight && (
          <div className="absolute top-full left-0 mt-1 p-1.5 bg-white dark:bg-[#0f1a26] border border-gray-200 dark:border-[#1c2a3a] rounded-lg shadow-xl z-50 flex flex-col gap-1 w-28">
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
                  setShowHighlight(false);
                }}
                className="flex items-center gap-1.5 px-2 py-1 text-xs hover:bg-gray-100 dark:hover:bg-[#1c2a3a] rounded text-left"
              >
                <span
                  className="w-3 h-3 rounded border border-gray-300 dark:border-slate-600 shrink-0"
                  style={{ backgroundColor: h.value || "transparent" }}
                />
                <span className="text-[11px] truncate">{h.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Link */}
      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          setLink();
        }}
        title="Chèn liên kết"
        className={`p-1.5 rounded-lg text-xs transition-colors ${
          editor.isActive("link")
            ? "bg-[#0f2942] text-white dark:bg-[#c29b38] dark:text-[#080e15]"
            : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a] text-gray-700 dark:text-slate-300"
        }`}
      >
        <LinkIcon className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
