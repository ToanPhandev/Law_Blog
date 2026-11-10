"use client";

import React, { useState, useRef, useEffect } from "react";
import { Check, ChevronDown, FolderOpen, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  postCount?: number;
}

interface CategoryMultiSelectProps {
  categories: CategoryOption[];
  selectedSlugs: string[];
  onChange: (slugs: string[]) => void;
  className?: string;
}

export function CategoryMultiSelect({
  categories,
  selectedSlugs,
  onChange,
  className,
}: CategoryMultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Đóng dropdown khi nhấp ra ngoài
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Toggle chọn một chuyên mục
  const handleToggle = (slug: string) => {
    if (selectedSlugs.includes(slug)) {
      onChange(selectedSlugs.filter((s) => s !== slug));
    } else {
      onChange([...selectedSlugs, slug]);
    }
  };

  // Chọn tất cả hoặc bỏ chọn
  const handleClearAll = () => {
    onChange([]);
  };

  // Nhãn hiển thị trên nút Trigger
  const triggerLabel = () => {
    if (selectedSlugs.length === 0) {
      return "Tất cả chuyên mục";
    }
    if (selectedSlugs.length === 1) {
      const found = categories.find((c) => c.slug === selectedSlugs[0]);
      return found ? found.name : "1 chuyên mục";
    }
    return `Đã chọn (${selectedSlugs.length}) chuyên mục`;
  };

  return (
    <div ref={containerRef} className={cn("relative inline-block text-left", className)}>
      {/* Trigger Button - Chuẩn thiết kế shadcn Select */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "flex h-9 w-full sm:w-auto min-w-[190px] items-center justify-between gap-2 rounded-lg border border-gray-200 dark:border-[#1c2a3a] bg-white dark:bg-[#080e15] px-3 py-2 text-sm text-[#0f2942] dark:text-slate-100 shadow-xs transition-colors outline-none cursor-pointer select-none",
          "hover:bg-gray-50 dark:hover:bg-[#0f1a26]",
          "focus-visible:ring-2 focus-visible:ring-[#0f2942]/20 dark:focus-visible:ring-[#c29b38]/30 focus-visible:border-[#0f2942] dark:focus-visible:border-[#c29b38]",
          isOpen && "border-[#0f2942] dark:border-[#c29b38] ring-2 ring-[#0f2942]/10 dark:ring-[#c29b38]/20"
        )}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2 truncate">
          <FolderOpen className="w-4 h-4 text-gray-400 dark:text-slate-500 shrink-0" />
          <span className="truncate font-medium">{triggerLabel()}</span>
        </div>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-gray-400 dark:text-slate-500 shrink-0 transition-transform duration-200 opacity-70",
            isOpen && "rotate-180 text-[#0f2942] dark:text-[#f4d48b]"
          )}
        />
      </button>

      {/* Popover Content */}
      {isOpen && (
        <div
          className={cn(
            "absolute left-0 z-50 mt-1.5 w-64 max-w-[calc(100vw-2rem)] max-h-80 overflow-y-auto rounded-lg border border-gray-200 dark:border-[#1c2a3a] bg-white dark:bg-[#0f1a26] p-1.5 text-[#0f2942] dark:text-slate-100 shadow-xl",
            "animate-in fade-in-0 zoom-in-95 duration-100"
          )}
          role="listbox"
        >
          {/* Header hành động nhanh */}
          <div className="flex items-center justify-between px-2 py-1.5 border-b border-gray-100 dark:border-[#1c2a3a] mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500">
              Chọn chuyên mục
            </span>
            {selectedSlugs.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-medium transition-colors"
              >
                Bỏ chọn tất cả
              </button>
            )}
          </div>

          {/* Tùy chọn "Tất cả chuyên mục" */}
          <div
            onClick={handleClearAll}
            className={cn(
              "relative flex w-full cursor-pointer items-center justify-between rounded-md py-1.5 pl-2.5 pr-2 text-sm outline-none select-none transition-colors",
              selectedSlugs.length === 0
                ? "bg-[#f0f5fa] dark:bg-[#c29b38]/15 text-[#0f2942] dark:text-[#f4d48b] font-semibold"
                : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a]"
            )}
            role="option"
            aria-selected={selectedSlugs.length === 0}
          >
            <span>Tất cả chuyên mục</span>
            {selectedSlugs.length === 0 && <Check className="w-4 h-4 text-[#0f2942] dark:text-[#f4d48b]" />}
          </div>

          <div className="my-1 h-px bg-gray-100 dark:bg-[#1c2a3a]" />

          {/* Danh sách từng chuyên mục */}
          {categories.map((cat) => {
            const isSelected = selectedSlugs.includes(cat.slug);
            return (
              <div
                key={cat.id}
                onClick={() => handleToggle(cat.slug)}
                className={cn(
                  "relative flex w-full cursor-pointer items-center justify-between rounded-md py-1.5 pl-2.5 pr-2 text-sm outline-none select-none transition-colors",
                  isSelected
                    ? "bg-[#f0f5fa] dark:bg-[#c29b38]/15 text-[#0f2942] dark:text-[#f4d48b] font-semibold"
                    : "hover:bg-gray-100 dark:hover:bg-[#1c2a3a]"
                )}
                role="option"
                aria-selected={isSelected}
              >
                <div className="flex items-center gap-2 truncate">
                  <div
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                      isSelected
                        ? "border-[#0f2942] bg-[#0f2942] text-white dark:border-[#c29b38] dark:bg-[#c29b38] dark:text-[#080e15]"
                        : "border-gray-300 dark:border-slate-600 bg-white dark:bg-[#080e15]"
                    )}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span className="truncate">{cat.name}</span>
                </div>
                {cat.postCount !== undefined && (
                  <span className="ml-2 text-xs text-gray-400 dark:text-slate-500 shrink-0">
                    ({cat.postCount})
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
