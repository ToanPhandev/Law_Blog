'use client'

import { Dialog, DialogPanel, Transition, TransitionChild } from '@headlessui/react'
import { Fragment, useState, useEffect } from 'react'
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

  const phone = contactSettings ? contactSettings.phone : siteMetadata.phone
  const email = contactSettings ? contactSettings.email : siteMetadata.email
  const officeHours = contactSettings ? contactSettings.officeHours : siteMetadata.officeHours
  const hasAnyContact = Boolean(phone || email || officeHours)

  const closeNav = () => {
    setNavShow(false)
    setIsContactOpen(false)
    setIsCategoriesOpen(false)
  }

  const onToggleNav = () => {
    setNavShow((status) => {
      if (status) {
        setIsContactOpen(false)
        setIsCategoriesOpen(false)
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

  return (
    <>
      <button
        type="button"
        aria-label="Toggle Menu"
        aria-expanded={navShow}
        onClick={onToggleNav}
        className="inline-flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-lg text-[#334155] transition-colors hover:bg-[#e2e8f0] sm:hidden dark:text-[#e2e8f0] dark:hover:bg-[#1c2a3a]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[18.5px] w-[18.5px]"
        >
          <line x1="4" x2="20" y1="12" y2="12" />
          <line x1="4" x2="20" y1="6" y2="6" />
          <line x1="4" x2="20" y1="18" y2="18" />
        </svg>
      </button>

      <Transition appear show={navShow} as={Fragment}>
        <Dialog as="div" onClose={closeNav} className="sm:hidden">
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-250"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 z-60 bg-[#080e15]/45 backdrop-blur-[2px]" />
          </TransitionChild>

          <div className="fixed inset-x-0 bottom-0 z-70 flex justify-center sm:hidden">
            <TransitionChild
              as={Fragment}
              enter="transition duration-250 ease-out transform"
              enterFrom="translate-y-full"
              enterTo="translate-y-0"
              leave="transition duration-200 ease-in transform"
              leaveFrom="translate-y-0"
              leaveTo="translate-y-full"
            >
              <DialogPanel className="flex max-h-[82dvh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-3xl border-t border-[#c29b38]/35 bg-[#f8fafc] shadow-[0_-10px_32px_rgba(15,41,66,0.22)] dark:bg-[#080e15] dark:shadow-[0_-12px_36px_rgba(2,6,12,0.72)]">
                {/* Thanh gờ kéo ở đỉnh Bottom Sheet */}
                <div
                  className="mx-auto mt-2.5 mb-1 h-1 w-10 shrink-0 rounded-full bg-[#cbd5e1] dark:bg-[#1c2a3a]"
                  aria-hidden="true"
                />

                {/* Thân Drawer cuộn được (nằm ở nửa dưới vừa tầm ngón cái) */}
                <nav className="flex flex-1 flex-col overflow-y-auto px-5 pt-1.5 pb-4 text-left">
                  {/* Nhóm Điều hướng chính */}
                  <div className="space-y-0.5">
                    <Link
                      href="/"
                      onClick={closeNav}
                      className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-base font-semibold text-[#0f2942] transition-colors hover:bg-[#f0f5fa] hover:text-[#85631e] dark:text-[#f8fafc] dark:hover:bg-[#0f1a26] dark:hover:text-[#f4d48b]"
                    >
                      <Home className="h-[18px] w-[18px] text-[#64748b] dark:text-[#94a3b8]" />
                      <span>{t('nav.home')}</span>
                    </Link>

                    <div>
                      <button
                        type="button"
                        onClick={() => setIsCategoriesOpen((prev) => !prev)}
                        aria-expanded={isCategoriesOpen}
                        className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2 py-2.5 text-base font-semibold text-[#0f2942] transition-colors hover:bg-[#f0f5fa] hover:text-[#85631e] dark:text-[#f8fafc] dark:hover:bg-[#0f1a26] dark:hover:text-[#f4d48b]"
                      >
                        <span className="flex items-center gap-3">
                          <FolderTree className="h-[18px] w-[18px] text-[#64748b] dark:text-[#94a3b8]" />
                          <span>{t('nav.categories')}</span>
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#64748b] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] dark:text-[#94a3b8] ${
                            isCategoriesOpen ? 'rotate-180 text-[#c29b38]' : ''
                          }`}
                        />
                      </button>

                      <div
                        aria-hidden={!isCategoriesOpen}
                        className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isCategoriesOpen
                            ? 'mt-1 mb-3 grid-rows-[1fr] opacity-100'
                            : 'pointer-events-none mt-0 mb-0 grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div
                            className={`space-y-0.5 rounded-xl border border-[#e2e8f0] bg-white/90 p-2 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-[#1c2a3a] dark:bg-[#0f1a26]/90 ${
                              isCategoriesOpen ? 'translate-y-0' : '-translate-y-1.5'
                            }`}
                          >
                            {categories.map((cat) => {
                              const Icon = KNOWN_ICONS[cat.slug] || FolderTree
                              const catDisplayName =
                                cat.nameEn && locale === 'en' ? cat.nameEn : cat.name
                              return (
                                <Link
                                  key={cat.slug}
                                  href={`/categories/${cat.slug}`}
                                  onClick={closeNav}
                                  tabIndex={isCategoriesOpen ? undefined : -1}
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
                                onClick={closeNav}
                                tabIndex={isCategoriesOpen ? undefined : -1}
                                className="block rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-[#85631e] hover:underline dark:text-[#f4d48b]"
                              >
                                {t('contact.viewAllCategories')} &rarr;
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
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
                        className={`h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isContactOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <div
                      aria-hidden={!isContactOpen}
                      className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isContactOpen
                          ? 'mt-3 grid-rows-[1fr] opacity-100'
                          : 'pointer-events-none mt-0 grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div
                          className={`w-full rounded-xl border border-[#e2e8f0] bg-white/95 p-3.5 shadow-xs transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-[#1c2a3a] dark:bg-[#0f1a26]/95 ${
                            isContactOpen ? 'translate-y-0' : '-translate-y-1.5'
                          }`}
                        >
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
                                    tabIndex={isContactOpen ? undefined : -1}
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
                                    tabIndex={isContactOpen ? undefined : -1}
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
                      </div>
                    </div>
                  </div>

                  {/* Chọn ngôn ngữ */}
                  <div className="mt-4 flex flex-col gap-2">
                    <span className="text-[11px] font-bold tracking-wider text-[#64748b] uppercase dark:text-[#94a3b8]">
                      {t('nav.selectLanguage')}
                    </span>
                    <div className="relative grid w-full grid-cols-2 items-center rounded-xl border border-[#e2e8f0] bg-white p-1 shadow-xs dark:border-[#1c2a3a] dark:bg-[#0f1a26]">
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg border border-[#e2e8f0] bg-[#f1f5f9] shadow-xs transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-[#c29b38]/30 dark:bg-[#c29b38]/20 ${
                          locale === 'en' ? 'translate-x-full' : 'translate-x-0'
                        }`}
                      />

                      <button
                        type="button"
                        onClick={() => setLocale('vi')}
                        className={`relative z-10 flex h-8 cursor-pointer items-center justify-center gap-1.5 text-[12.5px] font-semibold transition-colors ${
                          locale === 'vi'
                            ? 'text-[#0f2942] dark:text-[#f4d48b]'
                            : 'text-[#64748b] hover:text-[#0f2942] dark:text-[#94a3b8] dark:hover:text-[#f8fafc]'
                        }`}
                      >
                        <span className="text-sm leading-none">🇻🇳</span>
                        <span className="leading-none">Tiếng Việt</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setLocale('en')}
                        className={`relative z-10 flex h-8 cursor-pointer items-center justify-center gap-1.5 text-[12.5px] font-semibold transition-colors ${
                          locale === 'en'
                            ? 'text-[#0f2942] dark:text-[#f4d48b]'
                            : 'text-[#64748b] hover:text-[#0f2942] dark:text-[#94a3b8] dark:hover:text-[#f8fafc]'
                        }`}
                      >
                        <span className="text-sm leading-none">🇬🇧</span>
                        <span className="leading-none">English</span>
                      </button>
                    </div>
                  </div>
                </nav>

                {/* Chân Bottom Sheet: Thương hiệu + Nút Đóng đặt ngay tầm ngón cái */}
                <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#e2e8f0] bg-white/92 px-5 pt-3 pb-[max(18px,env(safe-area-inset-bottom))] dark:border-[#1c2a3a] dark:bg-[#0f1a26]/92">
                  <Link href="/" onClick={closeNav} className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-lg border border-[#c29b38]/35 bg-[#f0f5fa] p-[5px] text-[#0f2942] dark:border-[#c29b38]/42 dark:bg-[#0f1a26] dark:text-[#c29b38]">
                      <Logo />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-serif text-[15px] leading-tight font-bold text-[#0f2942] dark:text-[#f8fafc]">
                        {siteMetadata.headerTitle}
                      </div>
                      <div className="truncate text-[11px] font-medium text-[#64748b] dark:text-[#94a3b8]">
                        Góc nhìn Pháp lý Chuyên sâu
                      </div>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={closeNav}
                    aria-label="Close Menu"
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#e2e8f0] bg-[#f0f5fa] px-3.5 py-2 text-[13px] font-bold text-[#0f2942] transition-colors hover:border-[#c29b38] dark:border-[#1c2a3a] dark:bg-[#0f1a26] dark:text-[#f8fafc]"
                  >
                    <X className="h-4 w-4" />
                    <span>{locale === 'en' ? 'Close' : 'Đóng'}</span>
                  </button>
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </Dialog>
      </Transition>
    </>
  )
}

export default MobileNav
