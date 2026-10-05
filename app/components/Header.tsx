'use client'

import { useState, useEffect, useRef } from 'react'
import siteMetadata from '@/data/siteMetadata'
import headerNavLinks from '@/data/headerNavLinks'
import Logo from '@/data/logo.svg'
import Link from './Link'
import MobileNav from './MobileNav'
import SearchButton from './SearchButton'
import { Theme } from '@/components/ui/theme'
import { Phone, Mail, Clock, ChevronDown, ShieldCheck } from 'lucide-react'

const Header = () => {
  const [isVisible, setIsVisible] = useState(true)
  const [isContactOpen, setIsContactOpen] = useState(false)
  const lastScrollY = useRef(0)
  const contactRef = useRef<HTMLDivElement>(null)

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
      } else if (scrollDiff < -8) {
        // Lướt lên (scrollDiff < -8) ở bất kỳ đâu -> hiện header
        setIsVisible(true)
      }

      lastScrollY.current = currentScrollY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Xử lý đóng Popup liên hệ khi click ra ngoài hoặc bấm phím Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (contactRef.current && !contactRef.current.contains(event.target as Node)) {
        setIsContactOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsContactOpen(false)
      }
    }

    if (isContactOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isContactOpen])

  return (
    <div
      className={`sticky top-2 z-50 w-full transition-all duration-300 ease-in-out sm:top-4 ${
        isVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-full opacity-0'
      }`}
    >
      {/* Main Header Capsule - Bo tròn mềm mại rounded-2xl sm:rounded-3xl */}
      <header className="flex w-full items-center justify-between rounded-2xl border border-gray-200/80 bg-white/90 px-4 py-2.5 shadow-md shadow-gray-200/50 backdrop-blur-md transition-all sm:rounded-3xl sm:px-6 sm:py-3.5 dark:border-gray-800/80 dark:bg-[#0f1a26]/90 dark:shadow-gray-950/50">
        {/* Logo & Brand Name */}
        <Link href="/" aria-label={siteMetadata.headerTitle} className="group">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#c29b38]/30 bg-[#f0f5fa] p-2 text-[#0f2942] shadow-xs transition-all group-hover:border-[#c29b38] sm:h-11 sm:w-11 dark:border-[#c29b38]/40 dark:bg-[#0f1a26] dark:text-[#c29b38]">
              <Logo />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-xl font-bold tracking-tight text-[#0f2942] transition-colors group-hover:text-[#163a5c] sm:text-2xl dark:text-gray-100 dark:group-hover:text-[#c29b38]">
                {siteMetadata.headerTitle}
              </span>
              <span className="hidden text-xs font-medium text-gray-500 sm:inline-block dark:text-gray-400">
                Góc nhìn Pháp lý Chuyên sâu
              </span>
            </div>
          </div>
        </Link>

        {/* Navigation & Actions */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          <nav className="hidden items-center space-x-1 sm:flex">
            {headerNavLinks
              .filter((link) => link.href !== '/')
              .map((link) => (
                <Link
                  key={link.title}
                  href={link.href}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100/80 hover:text-[#0f2942] dark:text-gray-200 dark:hover:bg-gray-800/80 dark:hover:text-[#c29b38]"
                >
                  {link.title}
                </Link>
              ))}
          </nav>

          {/* Nút Liên hệ kèm Popup thông tin chi tiết */}
          <div className="relative hidden sm:inline-block" ref={contactRef}>
            <button
              type="button"
              onClick={() => setIsContactOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#c29b38]/40 bg-[#0f2942] px-3.5 py-2 text-xs font-bold tracking-wide text-white uppercase shadow-xs transition-all hover:bg-[#163a5c] dark:bg-[#c29b38] dark:text-[#080e15] dark:hover:bg-[#d4af37]"
              aria-expanded={isContactOpen}
              aria-haspopup="true"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Liên hệ</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform duration-200 ${
                  isContactOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Popup chi tiết thông tin liên hệ */}
            {isContactOpen && (
              <div className="absolute top-full right-0 z-50 mt-2 w-80 rounded-2xl border border-gray-200/90 bg-white/95 p-4 shadow-xl backdrop-blur-md transition-all dark:border-gray-800/90 dark:bg-[#0f1a26]/95 dark:shadow-black/60">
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
                    href={`mailto:${siteMetadata.email}?subject=Yêu cầu Tư vấn Pháp lý`}
                    className="group flex items-start gap-2.5 rounded-xl p-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f0f5fa] text-[#0f2942] transition-colors group-hover:bg-[#0f2942] group-hover:text-white dark:bg-[#1c2a3a] dark:text-[#f4d48b] dark:group-hover:bg-[#c29b38] dark:group-hover:text-[#080e15]">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                        Hòm thư điện tử:
                      </div>
                      <div className="truncate font-semibold text-gray-700 dark:text-gray-200">
                        {siteMetadata.email}
                      </div>
                    </div>
                  </a>

                  {/* Giờ làm việc */}
                  <div className="flex items-start gap-2.5 rounded-xl p-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f0f5fa] text-[#0f2942] dark:bg-[#1c2a3a] dark:text-[#f4d48b]">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                        Giờ làm việc:
                      </div>
                      <div className="font-medium text-gray-600 dark:text-gray-300">
                        {siteMetadata.officeHours || 'T2 - T6: 08:00 - 17:30'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <SearchButton />
          <Theme variant="tabs" size="sm" themes={['light', 'dark', 'system']} />
          <MobileNav />
        </div>
      </header>
    </div>
  )
}

export default Header
