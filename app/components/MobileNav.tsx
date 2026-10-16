'use client'

import { Dialog, DialogPanel, Transition, TransitionChild } from '@headlessui/react'
import { disableBodyScroll, enableBodyScroll, clearAllBodyScrollLocks } from 'body-scroll-lock'
import { Fragment, useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import Link from './Link'
import siteMetadata from '@/data/siteMetadata'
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

const KNOWN_ICONS: Record<string, LucideIcon> = {
  'phan-tich-ban-an-so-bo': Scale,
  'phan-tich-ban-an-chi-tiet': FileText,
  'binh-luan-luat-moi': BookOpen,
  'binh-luan-tinh-huong-phap-ly': Briefcase,
  'chuyen-muc-khac': FolderTree,
}

import type { ContactSettings } from '@/lib/settings'

interface MobileNavProps {
  categories?: { id?: string; name: string; nameEn?: string | null; slug: string; count?: number }[]
  contactSettings?: ContactSettings
}

const MobileNav = ({ categories = [], contactSettings }: MobileNavProps) => {
  const { t, locale, setLocale } = useLanguage()
  const [navShow, setNavShow] = useState(false)
  const [isContactOpen, setIsContactOpen] = useState(false)
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false)
  const navRef = useRef(null)

  const phone = contactSettings ? contactSettings.phone : siteMetadata.phone
  const email = contactSettings ? contactSettings.email : siteMetadata.email
  const officeHours = contactSettings ? contactSettings.officeHours : siteMetadata.officeHours
  const hasAnyContact = Boolean(phone || email || officeHours)

  const onToggleNav = () => {
    setNavShow((status) => {
      if (status) {
        enableBodyScroll(navRef.current)
        setIsContactOpen(false)
        setIsCategoriesOpen(false)
      } else {
        // Prevent scrolling
        disableBodyScroll(navRef.current)
      }
      return !status
    })
  }

  useEffect(() => {
    if (!navShow) {
      setIsContactOpen(false)
      setIsCategoriesOpen(false)
    }
  }, [navShow])

  useEffect(() => {
    return clearAllBodyScrollLocks
  })

  return (
    <>
      <button aria-label="Toggle Menu" onClick={onToggleNav} className="sm:hidden">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="hover:text-primary-500 dark:hover:text-primary-400 h-8 w-8 text-gray-900 dark:text-gray-100"
        >
          <path
            fillRule="evenodd"
            d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      <Transition appear show={navShow} as={Fragment} unmount={false}>
        <Dialog as="div" onClose={onToggleNav} unmount={false}>
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
            unmount={false}
          >
            <div className="fixed inset-0 z-60 bg-black/25" />
          </TransitionChild>

          <TransitionChild
            as={Fragment}
            enter="transition ease-in-out duration-300 transform"
            enterFrom="translate-x-full opacity-0"
            enterTo="translate-x-0 opacity-95"
            leave="transition ease-in duration-200 transform"
            leaveFrom="translate-x-0 opacity-95"
            leaveTo="translate-x-full opacity-0"
            unmount={false}
          >
            <DialogPanel className="fixed top-0 left-0 z-70 h-full w-full bg-[#f8fafc]/98 duration-300 dark:bg-[#080e15]/98">
              <nav
                ref={navRef}
                className="mt-12 flex h-full basis-0 flex-col items-start overflow-y-auto pt-6 pr-12 pl-10 text-left"
              >
                <div className="mb-8 font-serif text-2xl font-bold tracking-tight text-[#0f2942] dark:text-gray-100">
                  {siteMetadata.headerTitle}
                </div>

                {/* Trang chủ */}
                <Link
                  href="/"
                  className="mb-4 py-2 pr-4 font-serif text-2xl font-bold tracking-wide text-gray-900 transition-colors hover:text-[#0f2942] dark:text-gray-100 dark:hover:text-[#c29b38]"
                  onClick={onToggleNav}
                >
                  {t('nav.home')}
                </Link>

                {/* Chuyên mục Accordion */}
                <div className="mb-4 w-full">
                  <button
                    type="button"
                    onClick={() => setIsCategoriesOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between py-2 pr-4 font-serif text-2xl font-bold tracking-wide text-gray-900 transition-colors hover:text-[#0f2942] dark:text-gray-100 dark:hover:text-[#c29b38]"
                  >
                    <span>{t('nav.categories')}</span>
                    <ChevronDown
                      className={`h-5 w-5 text-gray-500 transition-transform duration-200 ${
                        isCategoriesOpen ? 'rotate-180 text-[#c29b38]' : ''
                      }`}
                    />
                  </button>

                  {isCategoriesOpen && (
                    <div className="mt-2 space-y-2 rounded-2xl border border-gray-200/80 bg-white/80 p-3 pl-4 dark:border-gray-800 dark:bg-[#0f1a26]/70">
                      {categories.map((cat) => {
                        const Icon = KNOWN_ICONS[cat.slug] || FolderTree
                        const catDisplayName = cat.nameEn && locale === 'en' ? cat.nameEn : cat.name
                        return (
                          <Link
                            key={cat.slug}
                            href={`/categories/${cat.slug}`}
                            className="flex items-center gap-2.5 py-1.5 text-base font-medium text-gray-700 transition-colors hover:text-[#0f2942] dark:text-gray-300 dark:hover:text-[#F4D48B]"
                            onClick={onToggleNav}
                          >
                            <Icon className="h-4 w-4 text-[#c29b38]" />
                            <span>{catDisplayName}</span>
                          </Link>
                        )
                      })}
                      <div className="border-t border-gray-100 pt-2 dark:border-gray-800">
                        <Link
                          href="/categories"
                          className="block text-sm font-semibold text-[#c29b38] hover:underline"
                          onClick={onToggleNav}
                        >
                          {t('contact.viewAllCategories')} &rarr;
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* Khu vực nút Liên hệ dạng Accordion sổ ra thông tin */}
                <div className="mt-6 w-full border-t border-gray-200 pt-6 dark:border-gray-800">
                  <button
                    type="button"
                    onClick={() => setIsContactOpen((prev) => !prev)}
                    className="btn-primary flex w-full items-center justify-between gap-2 text-center"
                    aria-expanded={isContactOpen}
                  >
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      <span>{t('nav.contact')}</span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isContactOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Bảng thông tin liên hệ sổ xuống mượt mà */}
                  {isContactOpen && (
                    <div className="mt-3 w-full rounded-2xl border border-gray-200/90 bg-white/95 p-4 shadow-sm backdrop-blur-md dark:border-gray-800/90 dark:bg-[#0f1a26]/95">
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
                  )}
                </div>

                {/* Chọn Ngôn ngữ trong Drawer (Segmented Control 100% full width, không tràn màn hình) */}
                <div className="mt-6 flex w-full flex-col gap-2.5 border-t border-gray-200/80 pt-6 pb-8 dark:border-gray-800">
                  <span className="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                    {t('nav.selectLanguage')}
                  </span>
                  <div className="relative flex w-full items-center rounded-2xl border border-gray-200/80 bg-white p-1 shadow-xs dark:border-[#1c2a3a] dark:bg-[#0f1a26]">
                    <button
                      type="button"
                      onClick={() => setLocale('vi')}
                      className={`relative z-10 flex flex-1 items-center justify-center gap-2 py-2 text-xs font-semibold transition-colors ${
                        locale === 'vi'
                          ? 'text-[#0f2942] dark:text-[#f4d48b]'
                          : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'
                      }`}
                    >
                      {locale === 'vi' && (
                        <motion.div
                          layoutId="mobile-drawer-lang-active"
                          className="absolute inset-0 -z-10 rounded-xl border border-gray-200/60 bg-gray-100 shadow-xs dark:border-[#c29b38]/30 dark:bg-[#c29b38]/20"
                          transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        />
                      )}
                      <span className="text-sm">🇻🇳</span>
                      <span>Tiếng Việt</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLocale('en')}
                      className={`relative z-10 flex flex-1 items-center justify-center gap-2 py-2 text-xs font-semibold transition-colors ${
                        locale === 'en'
                          ? 'text-[#0f2942] dark:text-[#f4d48b]'
                          : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'
                      }`}
                    >
                      {locale === 'en' && (
                        <motion.div
                          layoutId="mobile-drawer-lang-active"
                          className="absolute inset-0 -z-10 rounded-xl border border-gray-200/60 bg-gray-100 shadow-xs dark:border-[#c29b38]/30 dark:bg-[#c29b38]/20"
                          transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        />
                      )}
                      <span className="text-sm">🇬🇧</span>
                      <span>English</span>
                    </button>
                  </div>
                </div>
              </nav>

              <button
                className="fixed top-7 right-8 z-80 p-2 text-gray-900 hover:text-gray-600 dark:text-gray-100 dark:hover:text-gray-300"
                aria-label="Toggle Menu"
                onClick={onToggleNav}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-8 w-8"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </DialogPanel>
          </TransitionChild>
        </Dialog>
      </Transition>
    </>
  )
}

export default MobileNav
