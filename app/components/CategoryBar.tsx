'use client'

import { useEffect, useRef, useState } from 'react'
import Link from '@/components/Link'
import { useLanguage } from '@/lib/i18n/LanguageContext'
import { Check, SlidersHorizontal } from 'lucide-react'

export interface CategoryBarItem {
  id?: string
  name: string
  nameEn?: string | null
  slug: string
  count?: number
}

interface CategoryBarProps {
  categories: CategoryBarItem[]
  activeCategory?: string | null
}

/**
 * Thanh lọc chuyên mục dạng gạch chân kèm nút Lọc ghim bên phải (đồng bộ Web & Mobile).
 */
export default function CategoryBar({ categories, activeCategory = null }: CategoryBarProps) {
  const { t, locale } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const filterWrapRef = useRef<HTMLDivElement>(null)
  const tabsNavRef = useRef<HTMLElement>(null)

  const currentSlug = activeCategory || 'all'

  useEffect(() => {
    const activeEl = tabsNavRef.current?.querySelector<HTMLElement>(
      `[data-cat="${CSS.escape(currentSlug)}"]`
    )
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    }
  }, [currentSlug])

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (filterWrapRef.current && !filterWrapRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const getCategoryHref = (slug: string) => {
    return slug === 'all' ? '/' : `/?category=${encodeURIComponent(slug)}`
  }

  return (
    <div className="relative mb-6 flex items-center justify-between border-b border-[#e2e8f0] sm:mb-8 dark:border-[#1c2a3a]">
      {/* Thanh tab cuộn ngang bên trái */}
      <nav
        ref={tabsNavRef}
        aria-label={t('home.legalCategories')}
        className="no-scrollbar flex min-w-0 flex-1 items-center gap-[18px] overflow-x-auto pr-4 sm:gap-7"
      >
        <Link
          data-cat="all"
          href={getCategoryHref('all')}
          className={`relative py-2.5 pb-3 text-sm whitespace-nowrap transition-colors ${
            currentSlug === 'all'
              ? 'font-bold text-[#0f2942] dark:text-[#f8fafc]'
              : 'font-medium text-[#64748b] hover:text-[#0f2942] dark:text-[#94a3b8] dark:hover:text-[#f8fafc]'
          }`}
        >
          {t('home.all')}
          {currentSlug === 'all' && (
            <span
              className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#0f2942] dark:bg-[#c29b38]"
              aria-hidden="true"
            />
          )}
        </Link>

        {categories.map((cat) => {
          const isActive = currentSlug === cat.slug
          const displayName = locale === 'en' && cat.nameEn ? cat.nameEn : cat.name
          return (
            <Link
              key={cat.slug}
              data-cat={cat.slug}
              href={getCategoryHref(cat.slug)}
              className={`relative py-2.5 pb-3 text-sm whitespace-nowrap transition-colors ${
                isActive
                  ? 'font-bold text-[#0f2942] dark:text-[#f8fafc]'
                  : 'font-medium text-[#64748b] hover:text-[#0f2942] dark:text-[#94a3b8] dark:hover:text-[#f8fafc]'
              }`}
            >
              {displayName}
              {isActive && (
                <span
                  className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#0f2942] dark:bg-[#c29b38]"
                  aria-hidden="true"
                />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Nút Lọc ghim cố định bên phải kèm gradient fade */}
      <div
        ref={filterWrapRef}
        className="relative flex shrink-0 items-center bg-[#f8fafc] pb-1.5 pl-2.5 dark:bg-[#080e15]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 -left-5 w-5 bg-gradient-to-r from-transparent to-[#f8fafc] dark:to-[#080e15]"
        />
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-haspopup="true"
          aria-label={t('home.filter')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border bg-white/80 px-2 py-1.5 text-[12.5px] font-semibold text-[#0f2942] transition-colors hover:border-[#c29b38] sm:px-2.5 dark:bg-[#0f1a26]/85 dark:text-[#f8fafc] ${
            isOpen ? 'border-[#c29b38]' : 'border-[#e2e8f0] dark:border-[#1c2a3a]'
          }`}
        >
          <SlidersHorizontal className="h-[15px] w-[15px]" />
          <span className="hidden sm:inline">{t('home.filter')}</span>
        </button>

        {isOpen && (
          <div
            role="menu"
            className="absolute top-[calc(100%+8px)] right-0 z-60 w-[260px] rounded-[14px] border border-[#e2e8f0]/85 bg-white/95 p-2 shadow-[0_4px_16px_-2px_rgba(15,41,66,0.08),0_2px_6px_-1px_rgba(15,41,66,0.04)] backdrop-blur-md dark:border-[#1c2a3a]/88 dark:bg-[#0f1a26]/95 dark:shadow-[0_6px_24px_-2px_rgba(2,6,12,0.65)]"
          >
            <div className="mb-1 border-b border-[#e2e8f0] px-2.5 pt-1.5 pb-2 text-[10.5px] font-bold tracking-[0.06em] text-[#64748b] uppercase dark:border-[#1c2a3a] dark:text-[#94a3b8]">
              {t('home.legalCategories')}
            </div>

            <Link
              href={getCategoryHref('all')}
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className={`flex w-full items-center justify-between rounded-[9px] px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-[#e2e8f0] hover:text-[#0f2942] dark:hover:bg-[#1c2a3a] dark:hover:text-[#f8fafc] ${
                currentSlug === 'all'
                  ? 'font-bold text-[#0f2942] dark:text-[#f8fafc]'
                  : 'font-medium text-[#475569] dark:text-[#cbd5e1]'
              }`}
            >
              <span>{t('home.allArticles')}</span>
              {currentSlug === 'all' && <Check className="h-3.5 w-3.5 text-[#c29b38]" />}
            </Link>

            {categories.map((cat) => {
              const isActive = currentSlug === cat.slug
              const displayName = locale === 'en' && cat.nameEn ? cat.nameEn : cat.name
              return (
                <Link
                  key={cat.slug}
                  href={getCategoryHref(cat.slug)}
                  role="menuitem"
                  onClick={() => setIsOpen(false)}
                  className={`flex w-full items-center justify-between rounded-[9px] px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-[#e2e8f0] hover:text-[#0f2942] dark:hover:bg-[#1c2a3a] dark:hover:text-[#f8fafc] ${
                    isActive
                      ? 'font-bold text-[#0f2942] dark:text-[#f8fafc]'
                      : 'font-medium text-[#475569] dark:text-[#cbd5e1]'
                  }`}
                >
                  <span className="truncate pr-2">{displayName}</span>
                  {isActive && <Check className="h-3.5 w-3.5 shrink-0 text-[#c29b38]" />}
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
