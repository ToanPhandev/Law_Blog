'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, FolderOpen } from 'lucide-react'
import type { SearchCategory } from './expanding-search-dock-shadcnui'

interface CategoryMultiSelectProps {
  categories: SearchCategory[]
  selectedSlugs: string[]
  locale?: string
  onChangeAction: (slugs: string[]) => void
}

export function CategoryMultiSelect({
  categories,
  selectedSlugs,
  locale = 'vi',
  onChangeAction,
}: CategoryMultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const isEn = locale === 'en'

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleToggle = (slug: string) => {
    if (selectedSlugs.includes(slug)) {
      onChangeAction(selectedSlugs.filter((s) => s !== slug))
    } else {
      onChangeAction([...selectedSlugs, slug])
    }
  }

  const getCategoryLabel = (cat: SearchCategory) => (isEn && cat.nameEn ? cat.nameEn : cat.name)

  const triggerLabel = () => {
    if (selectedSlugs.length === 0) {
      return isEn ? 'All categories' : 'Tất cả chuyên mục'
    }
    if (selectedSlugs.length === 1) {
      const found = categories.find((c) => c.slug === selectedSlugs[0])
      return found ? getCategoryLabel(found) : isEn ? '1 category' : '1 chuyên mục'
    }
    return isEn
      ? `Selected (${selectedSlugs.length}) categories`
      : `Đã chọn (${selectedSlugs.length}) chuyên mục`
  }

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`flex h-9 w-full min-w-[190px] cursor-pointer items-center justify-between gap-2 rounded-lg border bg-white px-3 py-1.5 text-xs font-medium text-[#0f2942] shadow-xs transition-colors outline-none select-none sm:w-auto sm:text-sm dark:bg-[#080e15] dark:text-slate-100 ${
          isOpen
            ? 'border-[#0f2942] ring-2 ring-[#0f2942]/10 dark:border-[#c29b38] dark:ring-[#c29b38]/20'
            : 'border-gray-200 hover:bg-gray-50 dark:border-[#1c2a3a] dark:hover:bg-[#162436]'
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          <FolderOpen className="h-4 w-4 shrink-0 text-gray-400 dark:text-slate-500" />
          <span className="truncate">{triggerLabel()}</span>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 opacity-70 transition-transform duration-200 ${
            isOpen
              ? 'rotate-180 text-[#0f2942] dark:text-[#f4d48b]'
              : 'text-gray-400 dark:text-slate-500'
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 z-30 mt-1.5 max-h-72 w-64 max-w-[calc(100vw-2.5rem)] overflow-y-auto rounded-xl border border-gray-200 bg-white p-1.5 text-[#0f2942] shadow-xl dark:border-[#1c2a3a] dark:bg-[#0f1a26] dark:text-slate-100"
        >
          <div className="mb-1 flex items-center justify-between border-b border-gray-100 px-2 py-1.5 dark:border-[#1c2a3a]">
            <span className="text-[11px] font-semibold tracking-wider text-gray-400 uppercase dark:text-slate-500">
              {isEn ? 'Select categories' : 'Chọn chuyên mục'}
            </span>
            {selectedSlugs.length > 0 && (
              <button
                type="button"
                onClick={() => onChangeAction([])}
                className="cursor-pointer text-xs font-medium text-red-600 transition-colors hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
              >
                {isEn ? 'Clear all' : 'Bỏ chọn tất cả'}
              </button>
            )}
          </div>

          <button
            type="button"
            role="option"
            aria-selected={selectedSlugs.length === 0}
            onClick={() => onChangeAction([])}
            className={`flex w-full cursor-pointer items-center justify-between rounded-md py-1.5 pr-2 pl-2.5 text-left text-sm transition-colors ${
              selectedSlugs.length === 0
                ? 'bg-[#f0f5fa] font-semibold text-[#0f2942] dark:bg-[#c29b38]/15 dark:text-[#f4d48b]'
                : 'hover:bg-gray-100 dark:hover:bg-[#1c2a3a]'
            }`}
          >
            <span>{isEn ? 'All categories' : 'Tất cả chuyên mục'}</span>
            {selectedSlugs.length === 0 && (
              <Check className="h-4 w-4 text-[#0f2942] dark:text-[#f4d48b]" />
            )}
          </button>

          <div className="my-1 h-px bg-gray-100 dark:bg-[#1c2a3a]" />

          {categories.map((cat) => {
            const isSelected = selectedSlugs.includes(cat.slug)
            return (
              <button
                key={cat.slug}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleToggle(cat.slug)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-md py-1.5 pr-2 pl-2.5 text-left text-sm transition-colors ${
                  isSelected
                    ? 'bg-[#f0f5fa] font-semibold text-[#0f2942] dark:bg-[#c29b38]/15 dark:text-[#f4d48b]'
                    : 'hover:bg-gray-100 dark:hover:bg-[#1c2a3a]'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <div
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      isSelected
                        ? 'border-[#0f2942] bg-[#0f2942] text-white dark:border-[#c29b38] dark:bg-[#c29b38] dark:text-[#080e15]'
                        : 'border-gray-300 bg-white dark:border-slate-600 dark:bg-[#080e15]'
                    }`}
                  >
                    {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                  </div>
                  <span className="truncate">{getCategoryLabel(cat)}</span>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
