'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Calendar, FileText, Loader2, Search, Tag, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CategoryMultiSelect } from './category-multi-select'

export interface SearchCategory {
  id?: string
  name: string
  nameEn?: string | null
  slug: string
  count?: number
}

export interface SearchDocument {
  id: string
  slug: string
  title: string
  titleEn?: string | null
  excerpt?: string
  excerptEn?: string | null
  coverImage?: string | null
  tags: string[]
  categories: SearchCategory[]
  url: string
  date: string
}

type ExpandingSearchDockProps = {
  documents?: SearchDocument[]
  categories?: SearchCategory[]
  isLoading?: boolean
  locale?: string
  placeholder?: string
  onOpenAction?: () => void
  onSearchAction?: (query: string) => void
  onSelectResultAction?: (doc: SearchDocument) => void
}

/**
 * Chuẩn hóa chuỗi tiếng Việt (bỏ dấu, chữ thường) để tìm kiếm không phân biệt dấu.
 */
function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
}

function getLocalizedDocText(doc: SearchDocument, locale: string) {
  const isEn = locale === 'en'
  return {
    title: isEn && doc.titleEn ? doc.titleEn : doc.title,
    excerpt: (isEn && doc.excerptEn ? doc.excerptEn : doc.excerpt) || '',
  }
}

export function ExpandingSearchDock({
  documents = [],
  categories = [],
  isLoading = false,
  locale = 'vi',
  placeholder = 'Tìm kiếm bài viết...',
  onOpenAction,
  onSearchAction,
  onSelectResultAction,
}: ExpandingSearchDockProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedCategorySlugs, setSelectedCategorySlugs] = useState<string[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleExpand = () => {
    setIsExpanded(true)
    onOpenAction?.()
  }

  const handleCollapse = () => {
    setIsExpanded(false)
    setQuery('')
    setSelectedCategorySlugs([])
    setActiveIndex(0)
  }

  // Phím tắt Ctrl+K / Cmd+K để mở nhanh, Esc để đóng
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (isExpanded) {
          handleCollapse()
        } else {
          setIsExpanded(true)
          onOpenAction?.()
        }
      } else if (e.key === 'Escape' && isExpanded) {
        e.preventDefault()
        handleCollapse()
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [isExpanded, onOpenAction])

  // Tự động focus ô nhập ngay khi mở
  useEffect(() => {
    if (isExpanded) {
      const timer = setTimeout(() => inputRef.current?.focus(), 20)
      return () => clearTimeout(timer)
    }
  }, [isExpanded])

  const filteredDocuments = useMemo(() => {
    const normalizedQuery = normalizeText(query)

    return documents.filter((doc) => {
      if (selectedCategorySlugs.length > 0) {
        const hasCategory = doc.categories.some((cat) => selectedCategorySlugs.includes(cat.slug))
        if (!hasCategory) return false
      }

      if (!normalizedQuery) return true

      const searchableParts = [
        doc.title,
        doc.titleEn || '',
        doc.excerpt || '',
        doc.excerptEn || '',
        ...doc.tags,
        ...doc.categories.flatMap((c) => [c.name, c.nameEn || '']),
      ]

      return searchableParts.some((part) => normalizeText(part).includes(normalizedQuery))
    })
  }, [documents, query, selectedCategorySlugs])

  const visibleResults = useMemo(() => filteredDocuments.slice(0, 12), [filteredDocuments])

  useEffect(() => {
    setActiveIndex(0)
  }, [query, selectedCategorySlugs, isExpanded])

  const handleSelect = (doc: SearchDocument) => {
    handleCollapse()
    onSelectResultAction?.(doc)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (visibleResults[activeIndex]) {
      handleSelect(visibleResults[activeIndex])
      return
    }
    if (onSearchAction && query.trim()) {
      onSearchAction(query.trim())
    }
  }

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (visibleResults.length ? (prev + 1) % visibleResults.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) =>
        visibleResults.length ? (prev - 1 + visibleResults.length) % visibleResults.length : 0
      )
    }
  }

  const isEn = locale === 'en'

  return (
    <>
      {/* Nút kích hoạt tìm kiếm trên Header */}
      <motion.button
        type="button"
        onClick={handleExpand}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ duration: 0.12 }}
        aria-label={isEn ? 'Search articles' : 'Tìm kiếm bài viết'}
        title={isEn ? 'Search (Ctrl + K)' : 'Tìm kiếm (Ctrl + K)'}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white/90 text-gray-700 shadow-xs transition-colors hover:border-[#0F2942]/40 hover:bg-gray-50 hover:text-[#0F2942] sm:h-10 sm:w-10 dark:border-gray-700 dark:bg-[#0f1a26] dark:text-gray-200 dark:hover:border-[#c29b38]/50 dark:hover:bg-[#162436] dark:hover:text-[#f4d48b]"
      >
        <Search className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
      </motion.button>

      {/* Lớp phủ hiển thị ở giữa bên trên màn hình */}
      <AnimatePresence>
        {isExpanded && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isEn ? 'Search articles' : 'Tìm kiếm bài viết'}
            className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-14 sm:px-4 sm:pt-20"
          >
            {/* Nền mờ đóng khi bấm ra ngoài */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
              onClick={handleCollapse}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px]"
            />

            {/* Khung tìm kiếm chính căn giữa phía trên */}
            <div className="relative z-10 flex w-full max-w-2xl flex-col items-center gap-2.5">
              {/* Thanh tìm kiếm dạng pill bung nhanh */}
              <motion.form
                initial={{ width: 220, opacity: 0, y: -8 }}
                animate={{ width: '100%', opacity: 1, y: 0 }}
                exit={{ width: 220, opacity: 0, y: -8 }}
                transition={{
                  type: 'spring',
                  stiffness: 560,
                  damping: 36,
                  mass: 0.6,
                }}
                onSubmit={handleSubmit}
                className="w-full"
              >
                <div className="flex items-center gap-2 overflow-hidden rounded-full border border-gray-200 bg-white/95 px-3.5 shadow-xl backdrop-blur-md focus-within:border-[#0F2942] dark:border-gray-700 dark:bg-[#0f1a26]/95 dark:focus-within:border-[#c29b38]">
                  <Search className="h-4 w-4 shrink-0 text-gray-400 dark:text-gray-400" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleInputKeyDown}
                    placeholder={placeholder}
                    className="h-11 min-w-0 flex-1 border-0 bg-transparent px-1 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:ring-0 sm:h-12 dark:text-gray-100 dark:placeholder:text-gray-500"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('')
                        inputRef.current?.focus()
                      }}
                      aria-label={isEn ? 'Clear query' : 'Xóa từ khóa'}
                      className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCollapse}
                    aria-label={isEn ? 'Close search' : 'Đóng tìm kiếm'}
                    className="flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-gray-100 px-2.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    <span className="hidden sm:inline">Esc</span>
                    <X className="h-3.5 w-3.5 sm:hidden" />
                  </button>
                </div>
              </motion.form>

              {/* Bộ lọc chuyên mục (giống bên Admin) & Danh sách kết quả bên dưới */}
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="w-full rounded-2xl border border-gray-200 bg-white/95 shadow-2xl backdrop-blur-md dark:border-gray-800 dark:bg-[#0f1a26]/95"
              >
                {/* Thanh bộ lọc chuyên mục */}
                {categories.length > 0 && (
                  <div className="border-b border-gray-100 px-3 py-2.5 sm:px-4 dark:border-gray-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CategoryMultiSelect
                        categories={categories}
                        selectedSlugs={selectedCategorySlugs}
                        locale={locale}
                        onChangeAction={setSelectedCategorySlugs}
                      />
                      <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
                        {isEn
                          ? `${filteredDocuments.length} articles`
                          : `${filteredDocuments.length} bài viết`}
                      </span>
                    </div>

                    {/* Các chuyên mục đang lọc (nhấn X để gỡ nhanh) */}
                    {selectedCategorySlugs.length > 0 && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-gray-100 pt-2 text-xs dark:border-gray-800">
                        <span className="font-medium text-gray-500 dark:text-gray-400">
                          {isEn ? 'Filtering:' : 'Đang lọc:'}
                        </span>
                        {selectedCategorySlugs.map((slug) => {
                          const cat = categories.find((c) => c.slug === slug)
                          const label = cat ? (isEn && cat.nameEn ? cat.nameEn : cat.name) : slug
                          return (
                            <span
                              key={slug}
                              className="inline-flex items-center gap-1 rounded-full border border-[#0f2942]/20 bg-[#f0f5fa] px-2.5 py-0.5 font-semibold text-[#0f2942] dark:border-[#c29b38]/40 dark:bg-[#c29b38]/15 dark:text-[#f4d48b]"
                            >
                              <Tag className="h-3 w-3" />
                              {label}
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedCategorySlugs((prev) => prev.filter((s) => s !== slug))
                                }
                                title={isEn ? 'Remove category' : 'Bỏ chuyên mục này'}
                                className="ml-0.5 cursor-pointer transition-colors hover:text-red-500"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Kết quả tìm kiếm trực tiếp */}
                <div className="max-h-[58vh] overflow-y-auto rounded-b-2xl p-2 sm:max-h-[54vh]">
                  {isLoading ? (
                    <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500 dark:text-gray-400">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{isEn ? 'Loading articles...' : 'Đang tải danh sách bài viết...'}</span>
                    </div>
                  ) : visibleResults.length === 0 ? (
                    <div className="px-4 py-10 text-center">
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                        {isEn ? 'No matching articles found' : 'Không tìm thấy bài viết phù hợp'}
                      </p>
                      <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                        {isEn
                          ? 'Try a different keyword or select another category.'
                          : 'Hãy thử từ khóa khác hoặc chọn chuyên mục khác.'}
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-1">
                      {visibleResults.map((doc, idx) => {
                        const { title, excerpt } = getLocalizedDocText(doc, locale)
                        const isHighlighted = idx === activeIndex
                        return (
                          <li key={doc.id}>
                            <button
                              type="button"
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={() => handleSelect(doc)}
                              className={`flex w-full cursor-pointer items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors sm:px-3 ${
                                isHighlighted
                                  ? 'bg-[#0F2942]/8 dark:bg-[#c29b38]/15'
                                  : 'hover:bg-gray-50 dark:hover:bg-gray-800/60'
                              }`}
                            >
                              {/* Hình ảnh bìa bài viết (fallback icon nếu không có ảnh) */}
                              <div className="relative mt-0.5 flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-100 text-[#0F2942] sm:h-14 sm:w-24 dark:border-gray-700 dark:bg-gray-800 dark:text-[#f4d48b]">
                                {doc.coverImage ? (
                                  <img
                                    src={doc.coverImage}
                                    alt={title}
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <FileText className="h-5 w-5" />
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <span className="line-clamp-1 text-sm font-semibold text-[#0F2942] dark:text-slate-100">
                                  {title}
                                </span>
                                {excerpt && (
                                  <p className="mt-0.5 line-clamp-1 text-xs text-gray-500 dark:text-gray-400">
                                    {excerpt}
                                  </p>
                                )}
                                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-gray-400 dark:text-gray-500">
                                  <span className="inline-flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {new Date(doc.date).toLocaleDateString(
                                      isEn ? 'en-US' : 'vi-VN'
                                    )}
                                  </span>
                                  {doc.categories.slice(0, 2).map((c) => (
                                    <span
                                      key={c.slug}
                                      className="rounded bg-gray-100 px-1.5 py-0.5 font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                                    >
                                      {isEn && c.nameEn ? c.nameEn : c.name}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
