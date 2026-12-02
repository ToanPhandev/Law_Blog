'use client'

import { useEffect } from 'react'
import Link from '@/components/Link'
import { useLanguage } from '@/lib/i18n/LanguageContext'

export default function PostError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const { locale } = useLanguage()
  const isEnglish = locale === 'en'

  useEffect(() => {
    console.error('Lỗi tải bài viết:', error)
  }, [error])

  return (
    <div className="flex flex-col items-start justify-start px-4 py-12 md:mt-20 md:flex-row md:items-center md:justify-center md:space-x-6">
      <div className="space-x-2 pt-2 pb-4 md:space-y-5 md:pb-8">
        <h1 className="text-4xl leading-9 font-extrabold tracking-tight text-gray-900 md:border-r-2 md:px-6 md:text-6xl md:leading-14 dark:text-gray-100">
          503
        </h1>
      </div>
      <div className="max-w-md">
        <p className="mb-3 text-xl leading-normal font-bold text-[#0f2942] md:text-2xl dark:text-[#f4d48b]">
          {isEnglish
            ? 'Temporary connection issue while loading this article.'
            : 'Kết nối tạm thời bị gián đoạn khi tải bài viết.'}
        </p>
        <p className="mb-6 text-sm leading-relaxed text-gray-600 sm:text-base dark:text-gray-300">
          {isEnglish
            ? 'The server is busy or temporarily unreachable. Please try reloading the page.'
            : 'Hệ thống dữ liệu đang bận hoặc kết nối tạm thời chập chờn. Vui lòng thử tải lại trang.'}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="btn-primary inline-flex cursor-pointer items-center justify-center rounded-lg px-5 py-2.5 text-sm font-medium"
          >
            {isEnglish ? 'Try again' : 'Thử tải lại'}
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            {isEnglish ? 'Back to home' : 'Quay lại trang chủ'} &rarr;
          </Link>
        </div>
      </div>
    </div>
  )
}
