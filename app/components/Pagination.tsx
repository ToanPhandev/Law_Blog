'use client'

import Link from '@/components/Link'
import { usePathname } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export interface PaginationProps {
  totalPages: number
  currentPage: number
  basePath?: string
}

function getPaginationRange(currentPage: number, totalPages: number): (number | string)[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }

  if (currentPage <= 3) {
    return [1, 2, 3, 4, '...', totalPages]
  }

  if (currentPage >= totalPages - 2) {
    return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  }

  return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages]
}

export default function Pagination({ totalPages, currentPage, basePath }: PaginationProps) {
  const pathname = usePathname() || '/'

  // Chuẩn hóa basePath: nếu không truyền thì tự động lấy từ pathname hiện tại
  const pathWithoutPage = (basePath !== undefined ? basePath : pathname)
    .replace(/^\//, '')
    .replace(/\/page\/\d+\/?$/, '')
    .replace(/\/$/, '')

  const getPageUrl = (pageNumber: number) => {
    // Nếu ở trang chủ ('/' hoặc '')
    if (!pathWithoutPage || pathWithoutPage === '') {
      return pageNumber === 1 ? '/' : `/?page=${pageNumber}`
    }
    // Nếu ở trang danh mục phụ như /blog hoặc /tags/...
    return pageNumber === 1 ? `/${pathWithoutPage}/` : `/${pathWithoutPage}/page/${pageNumber}/`
  }

  const prevPage = currentPage - 1 > 0
  const nextPage = currentPage + 1 <= totalPages
  const pages = getPaginationRange(currentPage, totalPages)

  return (
    <div className="pt-8 pb-10">
      <nav
        aria-label="Điều hướng phân trang"
        className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 pt-6 sm:flex-row dark:border-gray-800"
      >
        {/* Nút Trang trước */}
        <div className="flex w-full justify-start sm:w-auto">
          {!prevPage ? (
            <button
              disabled
              aria-disabled="true"
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-100 px-3.5 py-2 text-sm font-semibold text-gray-400 opacity-60 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-600"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Trang trước</span>
            </button>
          ) : (
            <Link
              href={getPageUrl(currentPage - 1)}
              rel="prev"
              className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Trang trước</span>
            </Link>
          )}
        </div>

        {/* Danh sách các nút số trang */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {pages.map((page, idx) => {
            if (page === '...') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="flex h-9 w-9 items-center justify-center text-sm font-semibold text-gray-400 dark:text-gray-500"
                >
                  &hellip;
                </span>
              )
            }

            const pageNum = page as number
            const isCurrent = pageNum === currentPage

            return isCurrent ? (
              <span
                key={pageNum}
                aria-current="page"
                className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-[#0F2942] px-3 text-sm font-bold text-white shadow-xs dark:bg-[#c29b38] dark:text-[#080e15]"
              >
                {pageNum}
              </span>
            ) : (
              <Link
                key={pageNum}
                href={getPageUrl(pageNum)}
                className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition-colors hover:border-[#0F2942] hover:bg-gray-50 hover:text-[#0F2942] dark:border-gray-800 dark:bg-[#0f1a26] dark:text-gray-300 dark:hover:border-[#c29b38] dark:hover:bg-[#1c2a3a] dark:hover:text-[#f4d48b]"
              >
                {pageNum}
              </Link>
            )
          })}
        </div>

        {/* Nút Trang sau */}
        <div className="flex w-full justify-end sm:w-auto">
          {!nextPage ? (
            <button
              disabled
              aria-disabled="true"
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-100 px-3.5 py-2 text-sm font-semibold text-gray-400 opacity-60 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-600"
            >
              <span>Trang sau</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <Link
              href={getPageUrl(currentPage + 1)}
              rel="next"
              className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold"
            >
              <span>Trang sau</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </nav>
    </div>
  )
}
