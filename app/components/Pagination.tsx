'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, CornerDownLeft } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageContext'

export interface PaginationProps {
  totalPages: number
  currentPage: number
  basePath?: string
  categorySlug?: string | null
}

function getPaginationRange(currentPage: number, totalPages: number): (number | string)[] {
  // Nếu tổng số trang ít hơn hoặc bằng 3, hiển thị toàn bộ
  if (totalPages <= 3) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }

  // Luôn đảm bảo tối đa 3 nút số trang:
  // 1. Khi ở đầu (trang 1 hoặc 2): [1, 2, '...', totalPages]
  if (currentPage <= 2) {
    return [1, 2, '...', totalPages]
  }

  // 2. Khi ở cuối (trang totalPages hoặc totalPages - 1): [1, '...', totalPages - 1, totalPages]
  if (currentPage >= totalPages - 1) {
    return [1, '...', totalPages - 1, totalPages]
  }

  // 3. Khi ở các trang giữa (ví dụ trang 50 / 100): [1, '...', currentPage, '...', totalPages]
  return [1, '...', currentPage, '...', totalPages]
}

export default function Pagination({
  totalPages,
  currentPage,
  basePath,
  categorySlug,
}: PaginationProps) {
  const { t, locale } = useLanguage()
  const pathname = usePathname() || '/'
  const router = useRouter()

  const [jumpingIndex, setJumpingIndex] = useState<number | null>(null)
  const [jumpValue, setJumpValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // Chuẩn hóa basePath: nếu không truyền thì tự động lấy từ pathname hiện tại
  const pathWithoutPage = (basePath !== undefined ? basePath : pathname)
    .replace(/^\//, '')
    .replace(/\/page\/\d+\/?$/, '')
    .replace(/\/$/, '')

  const getPageUrl = (pageNumber: number) => {
    const base = !pathWithoutPage ? '/' : `/${pathWithoutPage}/`
    const params = new URLSearchParams()
    if (categorySlug && !pathWithoutPage) {
      params.set('category', categorySlug)
    }
    if (pageNumber > 1) {
      params.set('page', String(pageNumber))
    }
    const qs = params.toString()
    return qs ? `${base}?${qs}` : base
  }

  const prevPage = currentPage - 1 > 0
  const nextPage = currentPage + 1 <= totalPages
  const pages = getPaginationRange(currentPage, totalPages)

  // Tự động focus và bôi đen ô nhập khi bấm vào dấu ...
  useEffect(() => {
    if (jumpingIndex !== null && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [jumpingIndex])

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const target = parseInt(jumpValue, 10)
    if (!isNaN(target) && target >= 1 && target <= totalPages) {
      setJumpingIndex(null)
      setJumpValue('')
      router.push(getPageUrl(target))
    } else {
      setJumpingIndex(null)
      setJumpValue('')
    }
  }

  return (
    <div className="pt-8 pb-10">
      <nav
        aria-label={locale === 'en' ? 'Pagination navigation' : 'Điều hướng phân trang'}
        className="flex items-center justify-between gap-1.5 border-t border-gray-200 pt-6 sm:gap-4 dark:border-gray-800"
      >
        {/* Nút Trang trước */}
        <div className="flex shrink-0">
          {!prevPage ? (
            <button
              disabled
              aria-disabled="true"
              aria-label={t('pagination.previous')}
              className="inline-flex h-9 cursor-not-allowed items-center justify-center gap-1 rounded-lg border border-gray-200 bg-gray-100 px-2.5 text-xs font-semibold text-gray-400 opacity-60 sm:gap-1.5 sm:px-3.5 sm:text-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-600"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">{t('pagination.previous')}</span>
            </button>
          ) : (
            <Link
              href={getPageUrl(currentPage - 1)}
              rel="prev"
              aria-label={t('pagination.previous')}
              className="btn-secondary inline-flex h-9 items-center justify-center gap-1 px-2.5 text-xs font-semibold sm:gap-1.5 sm:px-3.5 sm:text-sm"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">{t('pagination.previous')}</span>
            </Link>
          )}
        </div>

        {/* Danh sách các nút số trang (Tối đa 3 số) */}
        <div className="flex min-w-0 flex-wrap items-center justify-center gap-1 sm:gap-1.5">
          {pages.map((page, idx) => {
            if (page === '...') {
              return jumpingIndex === idx ? (
                <form
                  key={`jump-${idx}`}
                  onSubmit={handleJumpSubmit}
                  className="inline-flex h-9 items-center rounded-lg border border-[#0F2942] bg-white p-0.5 shadow-xs dark:border-[#c29b38] dark:bg-[#0f1a26]"
                >
                  <input
                    ref={inputRef}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={totalPages}
                    value={jumpValue}
                    onChange={(e) => setJumpValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setJumpingIndex(null)
                        setJumpValue('')
                      }
                    }}
                    onBlur={() => {
                      setTimeout(() => {
                        setJumpingIndex(null)
                        setJumpValue('')
                      }, 180)
                    }}
                    aria-label={locale === 'en' ? 'Page number' : 'Số trang'}
                    placeholder={`${currentPage}`}
                    className="h-7 w-10 [appearance:textfield] rounded border-0 bg-transparent px-1 text-center text-xs font-bold text-[#0F2942] focus:ring-0 sm:w-12 dark:text-[#f4d48b] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="submit"
                    onMouseDown={(e) => e.preventDefault()}
                    title={locale === 'en' ? 'Go to page' : 'Đi đến trang'}
                    aria-label={locale === 'en' ? 'Go to page' : 'Đi đến trang'}
                    className="flex h-7 w-6 items-center justify-center rounded bg-[#0F2942] text-white transition-colors hover:bg-[#163a5c] dark:bg-[#c29b38] dark:text-[#080e15]"
                  >
                    <CornerDownLeft className="h-3.5 w-3.5" />
                  </button>
                </form>
              ) : (
                <button
                  key={`ellipsis-${idx}`}
                  type="button"
                  onClick={() => {
                    setJumpingIndex(idx)
                    setJumpValue('')
                  }}
                  title={locale === 'en' ? 'Click to jump to page' : 'Bấm để nhập số trang nhanh'}
                  aria-label={locale === 'en' ? 'Jump to page' : 'Nhập số trang nhanh'}
                  className="flex h-9 w-7 items-center justify-center rounded-lg border border-transparent text-xs font-semibold text-gray-400 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:text-[#0F2942] sm:w-9 sm:text-sm dark:text-gray-500 dark:hover:border-gray-700 dark:hover:bg-gray-800 dark:hover:text-[#f4d48b]"
                >
                  &hellip;
                </button>
              )
            }

            const pageNum = page as number
            const isCurrent = pageNum === currentPage

            return isCurrent ? (
              <span
                key={pageNum}
                aria-current="page"
                className="flex h-9 min-w-8 items-center justify-center rounded-lg bg-[#0F2942] px-2.5 text-xs font-bold text-white shadow-xs sm:min-w-9 sm:px-3 sm:text-sm dark:bg-[#c29b38] dark:text-[#080e15]"
              >
                {pageNum}
              </span>
            ) : (
              <Link
                key={pageNum}
                href={getPageUrl(pageNum)}
                className="flex h-9 min-w-8 items-center justify-center rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 transition-colors hover:border-[#0F2942] hover:bg-gray-50 hover:text-[#0F2942] sm:min-w-9 sm:px-3 sm:text-sm dark:border-gray-800 dark:bg-[#0f1a26] dark:text-gray-300 dark:hover:border-[#c29b38] dark:hover:bg-[#1c2a3a] dark:hover:text-[#f4d48b]"
              >
                {pageNum}
              </Link>
            )
          })}
        </div>

        {/* Nút Trang sau */}
        <div className="flex shrink-0">
          {!nextPage ? (
            <button
              disabled
              aria-disabled="true"
              aria-label={t('pagination.next')}
              className="inline-flex h-9 cursor-not-allowed items-center justify-center gap-1 rounded-lg border border-gray-200 bg-gray-100 px-2.5 text-xs font-semibold text-gray-400 opacity-60 sm:gap-1.5 sm:px-3.5 sm:text-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-600"
            >
              <span className="hidden sm:inline">{t('pagination.next')}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <Link
              href={getPageUrl(currentPage + 1)}
              rel="next"
              aria-label={t('pagination.next')}
              className="btn-secondary inline-flex h-9 items-center justify-center gap-1 px-2.5 text-xs font-semibold sm:gap-1.5 sm:px-3.5 sm:text-sm"
            >
              <span className="hidden sm:inline">{t('pagination.next')}</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </nav>
    </div>
  )
}
