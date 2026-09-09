import siteMetadata from '@/data/siteMetadata'
import headerNavLinks from '@/data/headerNavLinks'
import Logo from '@/data/logo.svg'
import Link from './Link'
import MobileNav from './MobileNav'
import SearchButton from './SearchButton'
import { Theme } from '@/components/ui/theme'
import { Phone, Mail, Clock } from 'lucide-react'

const Header = () => {
  let headerWrapperClass = 'w-full'
  if (siteMetadata.stickyNav) {
    headerWrapperClass += ' sticky top-0 z-50 bg-[#f8fafc]/95 dark:bg-[#080e15]/95 backdrop-blur'
  }

  return (
    <div className={headerWrapperClass}>
      {/* Topbar tiện ích pháp lý */}
      <div className="hidden border-b border-gray-200/80 py-2 text-xs text-gray-500 sm:block dark:border-gray-800/80 dark:text-gray-400">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <span className="flex items-center gap-1.5 font-medium text-gray-700 dark:text-gray-300">
              <Phone className="h-3.5 w-3.5 text-[#c29b38]" />
              Hotline:{' '}
              <strong className="text-[#0f2942] dark:text-[#f4d48b]">
                {siteMetadata.phone || '0901.234.567'}
              </strong>
            </span>
            <span className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#c29b38]" />
              {siteMetadata.email}
            </span>
            <span className="hidden items-center gap-1.5 md:flex">
              <Clock className="h-3.5 w-3.5 text-[#c29b38]" />
              {siteMetadata.officeHours || 'T2 - T6: 08:00 - 17:30'}
            </span>
          </div>
          <div className="text-[11px] font-medium tracking-wide text-gray-500 uppercase dark:text-gray-400">
            Tư vấn & Phân tích Pháp lý Chuẩn mực
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="flex w-full items-center justify-between border-b border-gray-200 py-4 transition-colors sm:py-5 dark:border-gray-800/80">
        {/* Logo & Brand Name */}
        <Link href="/" aria-label={siteMetadata.headerTitle} className="group">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#c29b38]/30 bg-[#f0f5fa] p-2 text-[#0f2942] shadow-sm transition-all group-hover:border-[#c29b38] dark:border-[#c29b38]/40 dark:bg-[#0f1a26] dark:text-[#c29b38]">
              <Logo />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-2xl font-bold tracking-tight text-[#0f2942] transition-colors group-hover:text-[#163a5c] dark:text-gray-100 dark:group-hover:text-[#c29b38]">
                {siteMetadata.headerTitle}
              </span>
              <span className="hidden text-xs font-medium text-gray-500 sm:inline-block dark:text-gray-400">
                Góc nhìn Pháp lý Chuyên sâu
              </span>
            </div>
          </div>
        </Link>

        {/* Navigation & Actions */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          <nav className="hidden items-center space-x-1 sm:flex">
            {headerNavLinks
              .filter((link) => link.href !== '/')
              .map((link) => (
                <Link
                  key={link.title}
                  href={link.href}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 hover:text-[#0f2942] dark:text-gray-200 dark:hover:bg-[#0f1a26] dark:hover:text-[#c29b38]"
                >
                  {link.title}
                </Link>
              ))}
          </nav>

          {/* Nút Kêu gọi Hành động CTA "Liên hệ tư vấn" */}
          <Link
            href={`mailto:${siteMetadata.email}?subject=Yêu cầu Tư vấn Pháp lý`}
            className="hidden items-center gap-1.5 rounded-lg border border-[#c29b38]/40 bg-[#0f2942] px-4 py-2 text-xs font-bold tracking-wide text-white uppercase shadow-sm transition-all hover:bg-[#163a5c] sm:inline-flex dark:bg-[#c29b38] dark:text-[#080e15] dark:hover:bg-[#d4af37]"
          >
            <Phone className="h-3.5 w-3.5" />
            Liên hệ tư vấn
          </Link>

          <SearchButton />
          <Theme variant="tabs" size="sm" themes={['light', 'dark', 'system']} />
          <MobileNav />
        </div>
      </header>
    </div>
  )
}

export default Header
