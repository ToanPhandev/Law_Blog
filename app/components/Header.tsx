import siteMetadata from '@/data/siteMetadata'
import headerNavLinks from '@/data/headerNavLinks'
import Logo from '@/data/logo.svg'
import Link from './Link'
import MobileNav from './MobileNav'
import SearchButton from './SearchButton'
import { Theme } from '@/components/ui/theme'

const Header = () => {
  let headerClass =
    'flex items-center w-full justify-between py-6 border-b border-gray-200 dark:border-gray-800/80 transition-colors'
  if (siteMetadata.stickyNav) {
    headerClass += ' sticky top-0 z-50 bg-[#f8fafc]/90 dark:bg-[#080e15]/90 backdrop-blur'
  }

  return (
    <header className={headerClass}>
      <Link href="/" aria-label={siteMetadata.headerTitle}>
        <div className="flex items-center justify-between">
          <div className="mr-3 text-[#0F2942] dark:text-[#C29B38]">
            <Logo />
          </div>
          {typeof siteMetadata.headerTitle === 'string' ? (
            <div className="hidden font-serif text-2xl font-bold tracking-tight text-[#0F2942] sm:block dark:text-gray-100">
              {siteMetadata.headerTitle}
            </div>
          ) : (
            siteMetadata.headerTitle
          )}
        </div>
      </Link>
      <div className="flex items-center space-x-4 leading-5 sm:-mr-6 sm:space-x-6">
        <div className="no-scrollbar hidden max-w-40 items-center gap-x-4 overflow-x-auto sm:flex md:max-w-72 lg:max-w-96">
          {headerNavLinks
            .filter((link) => link.href !== '/')
            .map((link) => (
              <Link
                key={link.title}
                href={link.href}
                className="m-1 font-medium text-gray-700 transition-colors hover:text-[#0F2942] dark:text-gray-200 dark:hover:text-[#C29B38]"
              >
                {link.title}
              </Link>
            ))}
        </div>
        <SearchButton />
        <Theme variant="tabs" size="sm" themes={['light', 'dark', 'system']} />
        <MobileNav />
      </div>
    </header>
  )
}

export default Header
