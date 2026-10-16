import 'css/tailwind.css'
import 'pliny/search/algolia.css'
import 'remark-github-blockquote-alert/alert.css'

import { Inter, Lora } from 'next/font/google'
import { Analytics, AnalyticsConfig } from 'pliny/analytics'
import { SearchProvider, SearchConfig } from 'pliny/search'
import Header from '@/components/Header'
import SectionContainer from '@/components/SectionContainer'
import Footer from '@/components/Footer'
import siteMetadata from '@/data/siteMetadata'
import { ThemeProviders } from './theme-providers'
import { Metadata } from 'next'

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-inter',
})

const lora = Lora({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-lora',
})

export const metadata: Metadata = {
  metadataBase: new URL(siteMetadata.siteUrl),
  title: {
    default: siteMetadata.title,
    template: `%s | ${siteMetadata.title}`,
  },
  description: siteMetadata.description,
  icons: {
    icon: '/icon.svg?v=4',
  },
  openGraph: {
    title: siteMetadata.title,
    description: siteMetadata.description,
    url: './',
    siteName: siteMetadata.title,
    images: [
      {
        url: siteMetadata.socialBanner,
        width: 1200,
        height: 630,
        alt: siteMetadata.title,
      },
    ],
    locale: 'vi_VN',
    type: 'website',
  },
  alternates: {
    canonical: './',
    types: {
      'application/rss+xml': `${siteMetadata.siteUrl}/feed.xml`,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  twitter: {
    title: siteMetadata.title,
    card: 'summary_large_image',
    images: [siteMetadata.socialBanner],
  },
}

import { cookies } from 'next/headers'
import { LanguageProvider, type Locale } from '@/lib/i18n/LanguageContext'
import { getSiteContactSettings } from '@/lib/settings'
import { getAllCategoriesWithCount } from '@/lib/posts'

export const revalidate = 60

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const basePath = process.env.BASE_PATH || ''
  const cookieStore = await cookies()
  const initialLocale = (cookieStore.get('NEXT_LOCALE')?.value as Locale) || 'vi'

  const [settings, categories] = await Promise.all([
    getSiteContactSettings(),
    getAllCategoriesWithCount(),
  ])

  return (
    <html
      lang={initialLocale === 'en' ? 'en-US' : siteMetadata.language}
      className={`${inter.variable} ${lora.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <meta name="msapplication-TileColor" content="#000000" />
      <meta name="theme-color" media="(prefers-color-scheme: light)" content="#f8fafc" />
      <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#080e15" />
      <link rel="alternate" type="application/rss+xml" href={`${basePath}/feed.xml`} />
      <body className="bg-[#f8fafc] pl-[calc(100vw-100%)] text-[#0f172a] antialiased selection:bg-[#c29b38]/25 selection:text-[#85631e] dark:bg-[#080e15] dark:text-[#e2e8f0] dark:selection:bg-[#c29b38]/30 dark:selection:text-[#f4d48b]">
        <ThemeProviders>
          <LanguageProvider initialLocale={initialLocale}>
            <Analytics analyticsConfig={siteMetadata.analytics as AnalyticsConfig} />
            <SectionContainer>
              <SearchProvider searchConfig={siteMetadata.search as SearchConfig}>
                <Header contactSettings={settings} categories={categories} />
                <main className="mb-auto pt-6 sm:pt-8 md:pt-10">{children}</main>
              </SearchProvider>
              <Footer contactSettings={settings} />
            </SectionContainer>
          </LanguageProvider>
        </ThemeProviders>
      </body>
    </html>
  )
}
