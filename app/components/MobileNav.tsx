'use client'

import { Dialog, DialogPanel, Transition, TransitionChild } from '@headlessui/react'
import { disableBodyScroll, enableBodyScroll, clearAllBodyScrollLocks } from 'body-scroll-lock'
import { Fragment, useState, useEffect, useRef } from 'react'
import Link from './Link'
import siteMetadata from '@/data/siteMetadata'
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
} from 'lucide-react'

const CATEGORIES = [
  {
    name: 'Phân tích bản án sơ bộ',
    slug: 'phan-tich-ban-an-so-bo',
    icon: Scale,
  },
  {
    name: 'Phân tích bản án chi tiết',
    slug: 'phan-tich-ban-an-chi-tiet',
    icon: FileText,
  },
  {
    name: 'Bình luận luật mới',
    slug: 'binh-luan-luat-moi',
    icon: BookOpen,
  },
  {
    name: 'Bình luận tình huống pháp lý',
    slug: 'binh-luan-tinh-huong-phap-ly',
    icon: Briefcase,
  },
]

const MobileNav = () => {
  const [navShow, setNavShow] = useState(false)
  const [isContactOpen, setIsContactOpen] = useState(false)
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false)
  const navRef = useRef(null)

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
                  Trang chủ
                </Link>

                {/* Chuyên mục Accordion */}
                <div className="mb-4 w-full">
                  <button
                    type="button"
                    onClick={() => setIsCategoriesOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between py-2 pr-4 font-serif text-2xl font-bold tracking-wide text-gray-900 transition-colors hover:text-[#0f2942] dark:text-gray-100 dark:hover:text-[#c29b38]"
                  >
                    <span>Chuyên mục</span>
                    <ChevronDown
                      className={`h-5 w-5 text-gray-500 transition-transform duration-200 ${
                        isCategoriesOpen ? 'rotate-180 text-[#c29b38]' : ''
                      }`}
                    />
                  </button>

                  {isCategoriesOpen && (
                    <div className="mt-2 space-y-2 rounded-2xl border border-gray-200/80 bg-white/80 p-3 pl-4 dark:border-gray-800 dark:bg-[#0f1a26]/70">
                      {CATEGORIES.map((cat) => {
                        const Icon = cat.icon
                        return (
                          <Link
                            key={cat.slug}
                            href={`/categories/${cat.slug}`}
                            className="flex items-center gap-2.5 py-1.5 text-base font-medium text-gray-700 transition-colors hover:text-[#0f2942] dark:text-gray-300 dark:hover:text-[#F4D48B]"
                            onClick={onToggleNav}
                          >
                            <Icon className="h-4 w-4 text-[#c29b38]" />
                            <span>{cat.name}</span>
                          </Link>
                        )
                      })}
                      <div className="border-t border-gray-100 pt-2 dark:border-gray-800">
                        <Link
                          href="/categories"
                          className="block text-sm font-semibold text-[#c29b38] hover:underline"
                          onClick={onToggleNav}
                        >
                          Xem tất cả chuyên mục &rarr;
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bài viết */}
                <Link
                  href="/blog"
                  className="mb-4 py-2 pr-4 font-serif text-2xl font-bold tracking-wide text-gray-900 transition-colors hover:text-[#0f2942] dark:text-gray-100 dark:hover:text-[#c29b38]"
                  onClick={onToggleNav}
                >
                  Bài viết
                </Link>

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
                      <span>Liên hệ</span>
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
                          <span>Tư vấn & Phân tích Pháp lý</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                          Sẵn sàng hỗ trợ và giải đáp thắc mắc pháp lý
                        </p>
                      </div>

                      {/* Danh sách thông tin liên lạc */}
                      <div className="space-y-2.5 pt-3 text-xs">
                        {/* Hotline */}
                        <a
                          href={`tel:${(siteMetadata.phone || '0901234567').replace(/[^0-9]/g, '')}`}
                          className="group flex items-start gap-2.5 rounded-xl p-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f0f5fa] text-[#0f2942] transition-colors group-hover:bg-[#0f2942] group-hover:text-white dark:bg-[#1c2a3a] dark:text-[#f4d48b] dark:group-hover:bg-[#c29b38] dark:group-hover:text-[#080e15]">
                            <Phone className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                              Hotline tư vấn (bấm để gọi):
                            </div>
                            <div className="font-bold text-[#0f2942] dark:text-[#f4d48b]">
                              {siteMetadata.phone || '0901.234.567'}
                            </div>
                          </div>
                        </a>

                        {/* Email */}
                        <a
                          href={`mailto:${siteMetadata.email}`}
                          className="group flex items-start gap-2.5 rounded-xl p-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f0f5fa] text-[#0f2942] transition-colors group-hover:bg-[#0f2942] group-hover:text-white dark:bg-[#1c2a3a] dark:text-[#f4d48b] dark:group-hover:bg-[#c29b38] dark:group-hover:text-[#080e15]">
                            <Mail className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                              Email trao đổi:
                            </div>
                            <div className="truncate font-semibold text-gray-700 dark:text-gray-200">
                              {siteMetadata.email}
                            </div>
                          </div>
                        </a>

                        {/* Giờ làm việc */}
                        <div className="flex items-start gap-2.5 rounded-xl p-2 text-gray-600 dark:text-gray-400">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                            <Clock className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                              Thời gian làm việc:
                            </div>
                            <div className="font-medium text-gray-700 dark:text-gray-300">
                              {siteMetadata.officeHours || 'T2 - T6: 08:00 - 17:30'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Slogan tôn chỉ */}
                      <div className="mt-3 rounded-xl border border-[#c29b38]/20 bg-[#fdf4df]/60 px-3 py-2 text-center text-[11px] text-[#85631e] italic dark:border-[#c29b38]/25 dark:bg-[#c29b38]/10 dark:text-[#f4d48b]">
                        &ldquo;Bảo vệ quyền lợi hợp pháp - Tận tâm & Khách quan&rdquo;
                      </div>
                    </div>
                  )}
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
