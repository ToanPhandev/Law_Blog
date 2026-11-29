import 'css/tailwind.css'
import 'remark-github-blockquote-alert/alert.css'

import { Inter, Lora } from 'next/font/google'
import { Analytics, AnalyticsConfig } from 'pliny/analytics'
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

const siteUrl = siteMetadata.siteUrl.replace(/\/+$/, '')
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim()

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteMetadata.headerTitle,
  title: {
    default: siteMetadata.title,
    template: `%s | ${siteMetadata.headerTitle}`,
  },
  description: siteMetadata.description,
  keywords: siteMetadata.keywords,
  authors: [{ name: siteMetadata.headerTitle, url: `${siteUrl}/` }],
  creator: siteMetadata.headerTitle,
  publisher: siteMetadata.headerTitle,
  icons: {
    icon: '/icon.svg?v=4',
  },
  openGraph: {
    title: siteMetadata.title,
    description: siteMetadata.description,
    url: `${siteUrl}/`,
    siteName: siteMetadata.headerTitle,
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
    canonical: `${siteUrl}/`,
    types: {
      'application/rss+xml': `${siteUrl}/feed.xml`,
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
    description: siteMetadata.description,
    card: 'summary_large_image',
    images: [siteMetadata.socialBanner],
  },
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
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

  const brandName = settings.siteName || siteMetadata.headerTitle
  const brandDescription = settings.description || siteMetadata.description
  const sameAs = [settings.facebook, settings.linkedin, settings.youtube].filter(
    (link): link is string => Boolean(link && /^https?:\/\//i.test(link))
  )

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: brandName,
        alternateName: siteMetadata.alternateNames || ['Cong Nhan Phap Ly'],
        description: brandDescription,
        inLanguage: ['vi-VN', 'en-US'],
        publisher: { '@id': `${siteUrl}/#organization` },
      },
      {
        '@type': 'LegalService',
        '@id': `${siteUrl}/#organization`,
        name: brandName,
        alternateName: siteMetadata.alternateNames || ['Cong Nhan Phap Ly'],
        url: `${siteUrl}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}${siteMetadata.siteLogo}`,
        },
        image: siteMetadata.socialBanner,
        description: brandDescription,
        ...(settings.email ? { email: settings.email } : {}),
        ...(settings.phone ? { telephone: settings.phone } : {}),
        ...(settings.address
          ? {
              address: {
                '@type': 'PostalAddress',
                streetAddress: settings.address,
                addressCountry: 'VN',
              },
            }
          : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
    ],
  }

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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <ThemeProviders>
          <LanguageProvider initialLocale={initialLocale}>
            <Analytics analyticsConfig={siteMetadata.analytics as AnalyticsConfig} />
            <SectionContainer>
              <Header contactSettings={settings} categories={categories} />
              <main className="mb-auto pt-6 sm:pt-8 md:pt-10">{children}</main>
              <Footer contactSettings={settings} />
            </SectionContainer>
          </LanguageProvider>
        </ThemeProviders>
      </body>
    </html>
  )
}
