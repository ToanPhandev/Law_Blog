import { Metadata } from 'next'
import siteMetadata from '@/data/siteMetadata'

interface PageSEOProps {
  title: string
  description?: string
  image?: string
  canonicalPath?: string
  keywords?: string[]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any
}

export function genPageMetadata({
  title,
  description,
  image,
  canonicalPath,
  keywords,
  ...rest
}: PageSEOProps): Metadata {
  const baseUrl = siteMetadata.siteUrl.replace(/\/+$/, '')
  const normalizedPath = canonicalPath
    ? `/${canonicalPath.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/')
    : undefined
  const fullUrl = normalizedPath ? `${baseUrl}${normalizedPath}` : undefined
  const rawImage = image || siteMetadata.socialBanner
  const imageUrl =
    rawImage.startsWith('http://') || rawImage.startsWith('https://')
      ? rawImage
      : `${baseUrl}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`
  const pageTitle = `${title} | ${siteMetadata.headerTitle}`
  const pageDescription = description || siteMetadata.description

  return {
    title,
    description: pageDescription,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    ...(fullUrl ? { alternates: { canonical: fullUrl } } : {}),
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: fullUrl || './',
      siteName: siteMetadata.headerTitle,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
      locale: 'vi_VN',
      type: 'website',
    },
    twitter: {
      title: pageTitle,
      description: pageDescription,
      card: 'summary_large_image',
      images: [imageUrl],
    },
    ...rest,
  }
}
