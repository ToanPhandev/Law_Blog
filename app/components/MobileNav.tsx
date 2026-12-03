'use client'

import { Dialog, DialogPanel, Transition, TransitionChild } from '@headlessui/react'
import { disableBodyScroll, enableBodyScroll, clearAllBodyScrollLocks } from 'body-scroll-lock'
import { Fragment, useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import Link from './Link'
import Logo from '@/data/logo.svg'
import siteMetadata from '@/data/siteMetadata'
import { useLanguage } from '@/lib/i18n/LanguageContext'
import type { ContactSettings } from '@/lib/settings'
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
  Home,
  X,
  type LucideIcon,
} from 'lucide-react'

const KNOWN_ICONS: Record<string, LucideIcon> = {
  'phan-tich-ban-an-so-bo': Scale,
  'phan-tich-ban-an-chi-tiet': FileText,
  'binh-luan-luat-moi': BookOpen,
  'binh-luan-tinh-huong-phap-ly': Briefcase,
  'chuyen-muc-khac': FolderTree,
}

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
      <button
        aria-label="Toggle Menu"
        onClick={onToggleNav}
        className="inline-flex h-[26px] w-[26px] cursor-pointer items-center justify-center rounded-[7px] text-[#334155] transition-colors hover:bg-[#e2e8f0] sm:hidden dark:text-[#e2e8f0] dark:hover:bg-[#1c2a3a]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[17px] w-[17px]"
        >
          <line x1="4" x2="20" y1="12" y2="12" />
          <line x1="4" x2="20" y1="6" y2="6" />
          <line x1="4" x2="20" y1="18" y2="18" />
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
            enterTo="translate-x-0 opacity-100"
            leave="transition ease-in duration-200 transform"
            leaveFrom="translate-x-0 opacity-100"
            leaveTo="translate-x-full opacity-0"
            unmount={false}
          >
            <DialogPanel className="fixed top-0 left-0 z-70 flex h-full w-full flex-col bg-[#f8fafc] duration-300 dark:bg-[#080e15]">
              {/* Phần đầu Drawer: Logo + Tên + Nút đóng thẳng hàng */}
              <div className="flex shrink-0 items-center justify-between px-5 pt-4 pb-2">
                <Link href="/" onClick={onToggleNav} className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#c29b38]/35 bg-[#f0f5fa] p-1.5 text-[#0f2942] dark:border-[#c29b38]/42 dark:bg-[#0f1a26] dark:text-[#c29b38]">
                    <Logo />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-serif text-[17px] leading-tight font-bold text-[#0f2942] dark:text-[#f8fafc]">
                      {siteMetadata.headerTitle}
                    </div>
                    <div className="truncate text-[11px] font-medium text-[#64748b] dark:text-[#94a3b8]">
                      Góc nhìn Pháp lý Chuyên sâu
                    </div>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={onToggleNav}
                  aria-label="Close Menu"
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#334155] transition-colors hover:bg-[#e2e8f0] dark:text-[#e2e8f0] dark:hover:bg-[#1c2a3a]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Thân Drawer cuộn được */}
              <nav
                ref={navRef}
                className="flex flex-1 flex-col overflow-y-auto px-5 pt-1 pb-6 text-left"
              >
                {/* Nhóm Điều hướng chính */}
                <div className="space-y-0.5">
                  <Link
                    href="/"
                    onClick={onToggleNav}
                    className="flex items-center gap-3 py-2.5 text-base font-semibold text-[#0f2942] transition-colors hover:text-[#85631e] dark:text-[#f8fafc] dark:hover:text-[#f4d48b]"
                  >
                    <Home className="h-[18px] w-[18px] text-[#64748b] dark:text-[#94a3b8]" />
                    <span>{t('nav.home')}</span>
                  </Link>

                  <div>
                    <button
                      type="button"
                      onClick={() => setIsCategoriesOpen((prev) => !prev)}
                      aria-expanded={isCategoriesOpen}
                      className="flex w-full cursor-pointer items-center justify-between py-2.5 text-base font-semibold text-[#0f2942] transition-colors hover:text-[#85631e] dark:text-[#f8fafc] dark:hover:text-[#f4d48b]"
                    >
                      <span className="flex items-center gap-3">
                        <FolderTree className="h-[18px] w-[18px] text-[#64748b] dark:text-[#94a3b8]" />
                        <span>{t('nav.categories')}</span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#64748b] transition-transform duration-200 dark:text-[#94a3b8] ${
                          isCategoriesOpen ? 'rotate-180 text-[#c29b38]' : ''
                        }`}
                      />
                    </button>

                    {isCategoriesOpen && (
                      <div className="mb-3 space-y-0.5 rounded-xl border border-[#e2e8f0] bg-white/80 p-2 dark:border-[#1c2a3a] dark:bg-[#0f1a26]/80">
                        {categories.map((cat) => {
                          const Icon = KNOWN_ICONS[cat.slug] || FolderTree
                          const catDisplayName =
                            cat.nameEn && locale === 'en' ? cat.nameEn : cat.name
                          return (
                            <Link
                              key={cat.slug}
                              href={`/categories/${cat.slug}`}
                              onClick={onToggleNav}
                              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-[#475569] transition-colors hover:bg-[#f0f5fa] hover:text-[#0f2942] dark:text-[#cbd5e1] dark:hover:bg-[#1c2a3a] dark:hover:text-[#f4d48b]"
                            >
                              <Icon className="h-4 w-4 shrink-0 text-[#c29b38]" />
                              <span className="truncate">{catDisplayName}</span>
                            </Link>
                          )
                        })}
                        <div className="mt-1 border-t border-[#e2e8f0] pt-1.5 dark:border-[#1c2a3a]">
                          <Link
                            href="/categories"
                            onClick={onToggleNav}
                            className="block rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-[#85631e] hover:underline dark:text-[#f4d48b]"
                          >
                            {t('contact.viewAllCategories')} &rarr;
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Nhóm Liên hệ (Accordion) */}
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setIsContactOpen((prev) => !prev)}
                    aria-expanded={isContactOpen}
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#c29b38]/40 bg-[#0f2942] px-4 py-2.5 text-[13px] font-bold tracking-wider text-white uppercase shadow-xs transition-colors hover:bg-[#163a5c] dark:bg-[#c29b38] dark:text-[#080e15] dark:hover:bg-[#d4af37]"
                  >
                    <span className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      <span>{t('nav.contact')}</span>
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isContactOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isContactOpen && (
                    <div className="mt-3 w-full rounded-xl border border-[#e2e8f0] bg-white/95 p-3.5 shadow-xs dark:border-[#1c2a3a] dark:bg-[#0f1a26]/95">
                      <div className="border-b border-[#e2e8f0] pb-2.5 dark:border-[#1c2a3a]">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0f2942] uppercase dark:text-[#f4d48b]">
                          <ShieldCheck className="h-4 w-4 text-[#c29b38]" />
                          <span>{t('contact.title')}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                          {t('contact.certifiedQuality')}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2.5">
                        {hasAnyContact ? (
                          <>
                            {phone && (
                              <a
                                href={`tel:${phone.replace(/[^0-9]/g, '')}`}
                                className="group flex items-start gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-[#f0f5fa] dark:hover:bg-[#1c2a3a]/60"
                              >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f0f5fa] text-[#0f2942] dark:bg-[#1c2a3a] dark:text-[#f4d48b]">
                                  <Phone className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-[11px] font-medium text-[#64748b] dark:text-[#94a3b8]">
                                    {t('contact.phone')}:
                                  </div>
                                  <div className="text-[13px] font-bold text-[#0f2942] dark:text-[#f4d48b]">
                                    {phone}
                                  </div>
                                </div>
                              </a>
                            )}

                            {email && (
                              <a
                                href={`mailto:${email}`}
                                className="group flex items-start gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-[#f0f5fa] dark:hover:bg-[#1c2a3a]/60"
                              >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f0f5fa] text-[#0f2942] dark:bg-[#1c2a3a] dark:text-[#f4d48b]">
                                  <Mail className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-[11px] font-medium text-[#64748b] dark:text-[#94a3b8]">
                                    {t('contact.email')}:
                                  </div>
                                  <div className="truncate text-[13px] font-semibold text-[#334155] dark:text-[#e2e8f0]">
                                    {email}
                                  </div>
                                </div>
                              </a>
                            )}

                            {officeHours && (
                              <div className="flex items-start gap-2.5 rounded-lg p-1.5">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f1f5f9] text-[#64748b] dark:bg-[#1c2a3a] dark:text-[#94a3b8]">
                                  <Clock className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-[11px] font-medium text-[#64748b] dark:text-[#94a3b8]">
                                    {t('contact.officeHours')}:
                                  </div>
                                  <div className="text-[13px] font-medium text-[#334155] dark:text-[#cbd5e1]">
                                    {officeHours}
                                  </div>
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="py-2 text-center text-[11px] text-[#64748b] italic dark:text-[#94a3b8]">
                            {locale === 'en'
                              ? 'Contact details will be updated soon'
                              : 'Thông tin liên hệ đang được cập nhật'}
                          </div>
                        )}
                      </div>

                      <div className="mt-2.5 rounded-lg border border-[#c29b38]/20 bg-[#fdf4df]/60 px-3 py-2 text-center text-[11.5px] text-[#85631e] italic dark:border-[#c29b38]/25 dark:bg-[#c29b38]/10 dark:text-[#f4d48b]">
                        &ldquo;Bảo vệ quyền lợi hợp pháp - Tận tâm & Khách quan&rdquo;
                      </div>
                    </div>
                  )}
                </div>

                {/* Chọn ngôn ngữ */}
                <div className="mt-4 flex flex-col gap-2">
                  <span className="text-[11px] font-bold tracking-wider text-[#64748b] uppercase dark:text-[#94a3b8]">
                    {t('nav.selectLanguage')}
                  </span>
                  <div className="relative flex w-full items-center rounded-xl border border-[#e2e8f0] bg-white p-1 shadow-xs dark:border-[#1c2a3a] dark:bg-[#0f1a26]">
                    <button
                      type="button"
                      onClick={() => setLocale('vi')}
                      className={`relative z-10 flex flex-1 cursor-pointer items-center justify-center gap-1.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                        locale === 'vi'
                          ? 'text-[#0f2942] dark:text-[#f4d48b]'
                          : 'text-[#64748b] hover:text-[#0f2942] dark:text-[#94a3b8] dark:hover:text-[#f8fafc]'
                      }`}
                    >
                      {locale === 'vi' && (
                        <motion.div
                          layoutId="mobile-drawer-lang-active"
                          className="absolute inset-0 -z-10 rounded-lg border border-[#e2e8f0] bg-[#f1f5f9] shadow-xs dark:border-[#c29b38]/30 dark:bg-[#c29b38]/20"
                          transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        />
                      )}
                      <span className="text-sm">🇻🇳</span>
                      <span>Tiếng Việt</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLocale('en')}
                      className={`relative z-10 flex flex-1 cursor-pointer items-center justify-center gap-1.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                        locale === 'en'
                          ? 'text-[#0f2942] dark:text-[#f4d48b]'
                          : 'text-[#64748b] hover:text-[#0f2942] dark:text-[#94a3b8] dark:hover:text-[#f8fafc]'
                      }`}
                    >
                      {locale === 'en' && (
                        <motion.div
                          layoutId="mobile-drawer-lang-active"
                          className="absolute inset-0 -z-10 rounded-lg border border-[#e2e8f0] bg-[#f1f5f9] shadow-xs dark:border-[#c29b38]/30 dark:bg-[#c29b38]/20"
                          transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        />
                      )}
                      <span className="text-sm">🇬🇧</span>
                      <span>English</span>
                    </button>
                  </div>
                </div>
              </nav>
            </DialogPanel>
          </TransitionChild>
        </Dialog>
      </Transition>
    </>
  )
}

export default MobileNav
