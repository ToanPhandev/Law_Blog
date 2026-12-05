'use client'

import { Fragment, useState, useEffect, useRef } from 'react'
import { Transition } from '@headlessui/react'
import siteMetadata from '@/data/siteMetadata'
import Logo from '@/data/logo.svg'
import Link from './Link'
import MobileNav from './MobileNav'
import SearchButton from './SearchButton'
import { Theme } from '@/components/ui/theme'
import { LanguageSelector } from '@/components/ui/language-selector'
import { useLanguage } from '@/lib/i18n/LanguageContext'
import {
  Phone,
  Mail,
  Clock,
  ChevronDown,
  ShieldCheck,
  Scale,
  FileText,
  BookOpen,
  Briefcase,
  FolderTree,
  type LucideIcon,
} from 'lucide-react'

const KNOWN_CATEGORY_META: Record<string, { desc: string; icon: LucideIcon }> = {
  'phan-tich-ban-an-so-bo': {
    desc: 'Đánh giá ban đầu các phán quyết, tranh chấp thực tiễn',
    icon: Scale,
  },
  'phan-tich-ban-an-chi-tiet': {
    desc: 'Phân tích chuyên sâu lập luận & căn cứ pháp lý',
    icon: FileText,
  },
  'binh-luan-luat-moi': {
    desc: 'Cập nhật, phân tích các đạo luật & nghị định mới',
    icon: BookOpen,
  },
  'binh-luan-tinh-huong-phap-ly': {
    desc: 'Mổ xẻ vụ việc, rủi ro pháp lý doanh nghiệp',
    icon: Briefcase,
  },
  'chuyen-muc-khac': {
    desc: 'Các bài viết và bình luận pháp lý tổng hợp khác',
    icon: FolderTree,
  },
}

import type { ContactSettings } from '@/lib/settings'

export interface HeaderCategoryItem {
  id?: string
  name: string
  nameEn?: string | null
  slug: string
  count?: number
}

interface HeaderProps {
  contactSettings?: ContactSettings
  categories?: HeaderCategoryItem[]
}

const Header = ({ contactSettings, categories = [] }: HeaderProps) => {
  const { t, locale } = useLanguage()
  const [isVisible, setIsVisible] = useState(true)
  const [isContactOpen, setIsContactOpen] = useState(false)
  const [isCategoryOpen, setIsCategoryOpen] = useState(false)
  const lastScrollY = useRef(0)
  const contactRef = useRef<HTMLDivElement>(null)
  const categoryRef = useRef<HTMLDivElement>(null)

  const phone = contactSettings ? contactSettings.phone : siteMetadata.phone
  const email = contactSettings ? contactSettings.email : siteMetadata.email
  const officeHours = contactSettings ? contactSettings.officeHours : siteMetadata.officeHours
  const hasAnyContact = Boolean(phone || email || officeHours)

  // Xử lý tự động ẩn / hiện khi cuộn trang
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY

      // Ở sát đỉnh trang (< 20px) luôn hiển thị
      if (currentScrollY <= 20) {
        setIsVisible(true)
        lastScrollY.current = currentScrollY
        return
      }

      const scrollDiff = currentScrollY - lastScrollY.current

      // Lướt xuống (scrollDiff > 8) và đã cuộn qua một đoạn (> 80px) -> ẩn header
      if (scrollDiff > 8 && currentScrollY > 80) {
        setIsVisible(false)
        setIsContactOpen(false) // Tự đóng popup liên hệ khi lướt xuống
        setIsCategoryOpen(false) // Tự đóng popup chuyên mục khi lướt xuống
      } else if (scrollDiff < -8) {
        // Lướt lên (scrollDiff < -8) ở bất kỳ đâu -> hiện header
        setIsVisible(true)
      }

      lastScrollY.current = currentScrollY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Xử lý đóng Popup khi click ra ngoài hoặc bấm phím Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (contactRef.current && !contactRef.current.contains(event.target as Node)) {
        setIsContactOpen(false)
      }
      if (categoryRef.current && !categoryRef.current.contains(event.target as Node)) {
        setIsCategoryOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsContactOpen(false)
        setIsCategoryOpen(false)
      }
    }

    if (isContactOpen || isCategoryOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isContactOpen, isCategoryOpen])

  return (
    <div
      className={`sticky top-2 z-50 w-full transition-all duration-300 ease-in-out sm:top-4 ${
        isVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-full opacity-0'
      }`}
    >
      {/* Main Header Capsule */}
      <header className="flex w-full flex-nowrap items-center justify-between gap-1.5 rounded-2xl border border-[#e2e8f0]/85 bg-white/92 px-3 py-2.5 shadow-[0_4px_16px_-2px_rgba(15,41,66,0.08),0_2px_6px_-1px_rgba(15,41,66,0.04)] backdrop-blur-md transition-all sm:gap-3 sm:rounded-3xl sm:px-6 sm:py-[13px] dark:border-[#1c2a3a]/88 dark:bg-[#0f1a26]/92 dark:shadow-[0_6px_24px_-2px_rgba(2,6,12,0.65)]">
        {/* Logo & Brand Name */}
        <Link href="/" aria-label={siteMetadata.headerTitle} className="group min-w-0 flex-1">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8.5px] border border-[#c29b38]/35 bg-[#f0f5fa] p-[5px] text-[#0f2942] transition-all group-hover:border-[#c29b38] sm:h-11 sm:w-11 sm:rounded-xl sm:p-2 dark:border-[#c29b38]/42 dark:bg-[#0f1a26] dark:text-[#c29b38]">
              <Logo />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="font-serif text-[clamp(14px,4vw,15.8px)] leading-[1.2] font-bold tracking-[-0.02em] whitespace-nowrap text-[#0f2942] transition-colors group-hover:text-[#163a5c] sm:truncate sm:text-[22px] dark:text-[#f8fafc] dark:group-hover:text-[#c29b38]">
                {siteMetadata.headerTitle}
              </span>
              <span className="mt-px hidden text-xs font-medium text-[#64748b] sm:inline-block dark:text-[#94a3b8]">
                Góc nhìn Pháp lý Chuyên sâu
              </span>
            </div>
          </div>
        </Link>

        {/* Navigation & Actions */}
        <div className="flex shrink-0 flex-nowrap items-center gap-[3px] sm:gap-2.5">
          <nav className="hidden items-center space-x-1 sm:flex">
            {/* Trang chủ */}
            <Link
              href="/"
              className="rounded-xl px-3 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100/80 hover:text-[#0f2942] dark:text-gray-200 dark:hover:bg-gray-800/80 dark:hover:text-[#c29b38]"
            >
              {t('nav.home')}
            </Link>

            {/* Menu sổ xuống: Chuyên mục */}
            <div className="relative" ref={categoryRef}>
              <button
                type="button"
                onClick={() => {
                  setIsCategoryOpen((prev) => !prev)
                  setIsContactOpen(false)
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                  isCategoryOpen
                    ? 'bg-gray-100 text-[#0f2942] dark:bg-gray-800 dark:text-[#c29b38]'
                    : 'text-gray-700 hover:bg-gray-100/80 hover:text-[#0f2942] dark:text-gray-200 dark:hover:bg-gray-800/80 dark:hover:text-[#c29b38]'
                }`}
                aria-expanded={isCategoryOpen}
                aria-haspopup="true"
              >
                <span>{t('nav.categories')}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    isCategoryOpen ? 'rotate-180 text-[#c29b38]' : 'text-gray-400'
                  }`}
                />
              </button>

              {/* Popup danh sách chuyên mục sổ xuống */}
              <Transition
                show={isCategoryOpen}
                as={Fragment}
                enter="transition duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                enterFrom="opacity-0 scale-95 -translate-y-1"
                enterTo="opacity-100 scale-100 translate-y-0"
                leave="transition duration-150 ease-in"
                leaveFrom="opacity-100 scale-100 translate-y-0"
                leaveTo="opacity-0 scale-95 -translate-y-1"
              >
                <div className="absolute top-full left-0 z-50 mt-2 w-80 origin-top-left rounded-2xl border border-gray-200/90 bg-white/95 p-3 shadow-xl backdrop-blur-md dark:border-gray-800/90 dark:bg-[#0f1a26]/95 dark:shadow-black/60">
                  <div className="border-b border-gray-100 px-3 pb-2 dark:border-gray-800/80">
                    <span className="text-[11px] font-bold tracking-wider text-gray-400 uppercase dark:text-gray-500">
                      {t('contact.legalTopics')}
                    </span>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {categories.map((cat) => {
                      const meta = KNOWN_CATEGORY_META[cat.slug]
                      const Icon = meta?.icon || FolderTree
                      const categoryDisplayName =
                        cat.nameEn && locale === 'en' ? cat.nameEn : cat.name
                      const desc =
                        meta?.desc ||
                        (cat.count !== undefined
                          ? `${cat.count} ${locale === 'en' ? 'articles' : 'bài viết phân tích'}`
                          : 'Phân tích & bình luận pháp lý')
                      return (
                        <Link
                          key={cat.slug}
                          href={`/categories/${cat.slug}`}
                          onClick={() => setIsCategoryOpen(false)}
                          className="group flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-[#f0f5fa] dark:hover:bg-gray-800/70"
                        >
                          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0f2942]/5 text-[#0f2942] transition-colors group-hover:bg-[#c29b38]/15 group-hover:text-[#c29b38] dark:bg-white/5 dark:text-gray-300 dark:group-hover:text-[#f4d48b]">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="block font-serif text-sm font-bold text-[#0f2942] transition-colors group-hover:text-[#B45309] dark:text-gray-200 dark:group-hover:text-[#F4D48B]">
                              {categoryDisplayName}
                            </span>
                            <span className="line-clamp-1 text-[11px] text-gray-500 dark:text-gray-400">
                              {desc}
                            </span>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                  <div className="mt-2 border-t border-gray-100 pt-2 dark:border-gray-800/80">
                    <Link
                      href="/categories"
                      onClick={() => setIsCategoryOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-1.5 text-xs font-semibold text-[#c29b38] transition-colors hover:bg-[#fdf4df] dark:hover:bg-[#c29b38]/15"
                    >
                      <span>{t('contact.viewAllCategories')}</span>
                      <span>&rarr;</span>
                    </Link>
                  </div>
                </div>
              </Transition>
            </div>
          </nav>

          {/* Nút Liên hệ kèm Popup thông tin chi tiết */}
          <div className="relative hidden sm:inline-block" ref={contactRef}>
            <button
              type="button"
              onClick={() => {
                setIsContactOpen((prev) => !prev)
                setIsCategoryOpen(false)
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#c29b38]/40 bg-[#0f2942] px-3.5 py-2 text-xs font-bold tracking-wide text-white uppercase shadow-xs transition-all hover:bg-[#163a5c] dark:bg-[#c29b38] dark:text-[#080e15] dark:hover:bg-[#d4af37]"
              aria-expanded={isContactOpen}
              aria-haspopup="true"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{t('nav.contact')}</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform duration-200 ${
                  isContactOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Popup chi tiết thông tin liên hệ */}
            <Transition
              show={isContactOpen}
              as={Fragment}
              enter="transition duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
              enterFrom="opacity-0 scale-95 -translate-y-1"
              enterTo="opacity-100 scale-100 translate-y-0"
              leave="transition duration-150 ease-in"
              leaveFrom="opacity-100 scale-100 translate-y-0"
              leaveTo="opacity-0 scale-95 -translate-y-1"
            >
              <div className="absolute top-full right-0 z-50 mt-2 w-80 origin-top-right rounded-2xl border border-gray-200/90 bg-white/95 p-4 shadow-xl backdrop-blur-md dark:border-gray-800/90 dark:bg-[#0f1a26]/95 dark:shadow-black/60">
                {/* Tiêu đề & phương châm */}
                <div className="border-b border-gray-100 pb-2.5 dark:border-gray-800/80">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#0f2942] uppercase dark:text-[#f4d48b]">
                    <ShieldCheck className="h-4 w-4 text-[#c29b38]" />
                    <span>{t('contact.title')}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                    {t('contact.certifiedQuality')}
                  </p>
                </div>

                {/* Danh sách thông tin liên lạc */}
                <div className="space-y-2.5 pt-3 text-xs">
                  {hasAnyContact ? (
                    <>
                      {/* Hotline */}
                      {phone && (
                        <a
                          href={`tel:${phone.replace(/[^0-9]/g, '')}`}
                          className="group flex items-start gap-2.5 rounded-xl p-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f0f5fa] text-[#0f2942] transition-colors group-hover:bg-[#0f2942] group-hover:text-white dark:bg-[#1c2a3a] dark:text-[#f4d48b] dark:group-hover:bg-[#c29b38] dark:group-hover:text-[#080e15]">
                            <Phone className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                              {t('contact.phone')}:
                            </div>
                            <div className="font-bold text-[#0f2942] dark:text-[#f4d48b]">
                              {phone}
                            </div>
                          </div>
                        </a>
                      )}

                      {/* Email */}
                      {email && (
                        <a
                          href={`mailto:${email}`}
                          className="group flex items-start gap-2.5 rounded-xl p-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f0f5fa] text-[#0f2942] transition-colors group-hover:bg-[#0f2942] group-hover:text-white dark:bg-[#1c2a3a] dark:text-[#f4d48b] dark:group-hover:bg-[#c29b38] dark:group-hover:text-[#080e15]">
                            <Mail className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                              {t('contact.email')}:
                            </div>
                            <div className="truncate font-semibold text-gray-700 dark:text-gray-200">
                              {email}
                            </div>
                          </div>
                        </a>
                      )}

                      {/* Giờ làm việc */}
                      {officeHours && (
                        <div className="flex items-start gap-2.5 rounded-xl p-2 text-gray-600 dark:text-gray-400">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                            <Clock className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                              {t('contact.officeHours')}:
                            </div>
                            <div className="font-medium text-gray-700 dark:text-gray-300">
                              {officeHours}
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="py-2 text-center text-[11px] text-gray-400 italic dark:text-gray-500">
                      {locale === 'en'
                        ? 'Contact details will be updated soon'
                        : 'Thông tin liên hệ đang được cập nhật'}
                    </div>
                  )}
                </div>

                {/* Slogan tôn chỉ */}
                <div className="mt-3 rounded-xl border border-[#c29b38]/20 bg-[#fdf4df]/60 px-3 py-2 text-center text-[11px] text-[#85631e] italic dark:border-[#c29b38]/25 dark:bg-[#c29b38]/10 dark:text-[#f4d48b]">
                  &ldquo;Bảo vệ quyền lợi hợp pháp - Tận tâm & Khách quan&rdquo;
                </div>
              </div>
            </Transition>
          </div>

          <span
            className="mx-0.5 hidden h-5 w-px bg-[#e2e8f0] sm:inline-block dark:bg-[#1c2a3a]"
            aria-hidden="true"
          />

          <SearchButton categories={categories} />
          <LanguageSelector />
          <Theme />
          <MobileNav categories={categories} contactSettings={contactSettings} />
        </div>
      </header>
    </div>
  )
}

export default Header
