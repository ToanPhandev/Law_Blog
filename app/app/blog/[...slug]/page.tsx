import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import siteMetadata from '@/data/siteMetadata'
import PostLayout from '@/layouts/PostLayout'
import { getPostBySlug, getAllPostSlugs } from '@/lib/posts'

export const revalidate = 86400
export const dynamicParams = true

export async function generateStaticParams() {
  const slugs = await getAllPostSlugs()
  return slugs
    .map((item) => ({
      slug: item.slug.split('/').filter(Boolean),
    }))
    .filter((item) => item.slug.length > 0)
}

function extractPlainTextExcerpt(html: string, maxLength = 160): string {
  if (!html) return ''
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim()

  if (text.length <= maxLength) return text
  const sliced = text.slice(0, maxLength)
  const lastSpace = sliced.lastIndexOf(' ')
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`
}

function extractSlug(slugParams?: string[]): string {
  if (!slugParams || !Array.isArray(slugParams)) return ''
  const cleanParts = slugParams
    .map((part) => {
      try {
        return decodeURIComponent(part).trim()
      } catch {
        return decodeURI(part).trim()
      }
    })
    .filter(Boolean)
  return cleanParts.join('/')
}

function inferOgImageType(imageUrl: string): string | undefined {
  let pathname = ''
  try {
    pathname = new URL(imageUrl).pathname.toLowerCase()
  } catch {
    pathname = imageUrl.split('?')[0].split('#')[0].toLowerCase()
  }

  if (pathname.endsWith('.jpg') || pathname.endsWith('.jpeg')) return 'image/jpeg'
  if (
    pathname.endsWith('.png') ||
    pathname.endsWith('/opengraph-image') ||
    pathname.endsWith('/opengraph-image/') ||
    pathname.endsWith('/twitter-image') ||
    pathname.endsWith('/twitter-image/')
  ) {
    return 'image/png'
  }
  if (pathname.endsWith('.webp')) return 'image/webp'
  if (pathname.endsWith('.gif')) return 'image/gif'
  return undefined
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata | undefined> {
  const params = await props.params
  const slug = extractSlug(params.slug)
  const result = await getPostBySlug(slug)

  if (!result?.post) {
    return
  }

  const post = result.post

  const publishedAt = new Date(post.createdAt).toISOString()
  const modifiedAt = new Date(post.updatedAt).toISOString()

  const siteUrl = siteMetadata.siteUrl.replace(/\/+$/, '')
  const rawImage = post.coverImage || siteMetadata.socialBanner
  const imageUrl =
    rawImage.startsWith('http://') || rawImage.startsWith('https://')
      ? rawImage
      : `${siteUrl}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`

  const cleanTitle = post.title?.trim() || ''
  const cleanSeoTitle = post.seoTitle?.trim() || ''

  const metaTitle = cleanSeoTitle || cleanTitle || siteMetadata.title

  const cleanExcerpt = post.excerpt?.trim() || ''
  const cleanSeoDescription = post.seoDescription?.trim() || ''
  const autoBodyExcerpt = extractPlainTextExcerpt(post.content, 160)

  const metaDescription =
    cleanSeoDescription || cleanExcerpt || autoBodyExcerpt || siteMetadata.description

  const postUrl = `${siteUrl}/blog/${post.slug}/`
  const keywords = Array.from(
    new Set(
      [
        ...post.categories.map((c) => c.name),
        ...post.tags.map((t) => t.name),
        siteMetadata.headerTitle,
      ].filter(Boolean)
    )
  )

  const ogImageType = inferOgImageType(imageUrl)

  const ogImages = [
    {
      url: imageUrl,
      width: 1200,
      height: 630,
      alt: metaTitle,
      ...(ogImageType ? { type: ogImageType } : {}),
    },
  ]

  return {
    title: metaTitle,
    description: metaDescription,
    keywords,
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      siteName: siteMetadata.headerTitle,
      locale: 'vi_VN',
      type: 'article',
      publishedTime: publishedAt,
      modifiedTime: modifiedAt,
      url: postUrl,
      images: ogImages,
      authors: [post.author?.name || siteMetadata.author],
      ...(post.categories[0]?.name ? { section: post.categories[0].name } : {}),
      ...(post.tags.length > 0 ? { tags: post.tags.map((t) => t.name) } : {}),
    },
    alternates: {
      canonical: postUrl,
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: [imageUrl],
    },
  }
}

export default async function Page(props: { params: Promise<{ slug: string[] }> }) {
  const params = await props.params
  const slug = extractSlug(params.slug)

  const result = await getPostBySlug(slug)
  if (!result?.post) {
    return notFound()
  }

  const { post, prevPost, nextPost } = result
  const hasEnglishVersion = Boolean(post.titleEn && post.contentEn)

  const authorDetails = [
    {
      name: post.author?.name || 'Luật sư phụ trách',
      avatar: post.author?.avatar,
      bio: post.author?.bio,
      linkedIn: post.author?.linkedIn,
    },
  ]

  const mainContent = {
    slug: post.slug,
    date: new Date(post.createdAt).toISOString(),
    title: post.title,
    titleEn: post.titleEn,
    content: post.content,
    contentEn: post.contentEn,
    hasEnglishVersion,
    isEnglishMode: false,
    tags: post.tags.map((t) => t.name),
    coverImage: post.coverImage,
    categories: post.categories,
    viewCount: post.viewCount,
    legalDocs: post.legalDocs,
  }

  const prev = prevPost
    ? {
        path: `blog/${prevPost.slug}`,
        title: prevPost.title,
        titleEn: prevPost.titleEn,
      }
    : undefined
  const next = nextPost
    ? {
        path: `blog/${nextPost.slug}`,
        title: nextPost.title,
        titleEn: nextPost.titleEn,
      }
    : undefined

  const siteUrl = siteMetadata.siteUrl.replace(/\/+$/, '')
  const postUrl = `${siteUrl}/blog/${post.slug}/`
  const rawImage = post.coverImage || siteMetadata.socialBanner
  const imageUrl =
    rawImage.startsWith('http://') || rawImage.startsWith('https://')
      ? rawImage
      : `${siteUrl}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`
  const articleDescription =
    (post.seoDescription || post.excerpt)?.trim() ||
    extractPlainTextExcerpt(post.content, 160) ||
    siteMetadata.description
  const authorName = post.author?.name || 'Luật sư phụ trách'
  const primaryCat = post.categories[0]

  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Trang chủ',
      item: `${siteUrl}/`,
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Bài viết',
      item: `${siteUrl}/blog/`,
    },
    ...(primaryCat
      ? [
          {
            '@type': 'ListItem',
            position: 3,
            name: primaryCat.name,
            item: `${siteUrl}/categories/${encodeURIComponent(primaryCat.slug)}/`,
          },
        ]
      : []),
    {
      '@type': 'ListItem',
      position: primaryCat ? 4 : 3,
      name: post.title,
      item: postUrl,
    },
  ]

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: post.title,
        description: articleDescription,
        image: [imageUrl],
        datePublished: new Date(post.createdAt).toISOString(),
        dateModified: new Date(post.updatedAt).toISOString(),
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': postUrl,
        },
        inLanguage: 'vi-VN',
        author: {
          '@type': 'Person',
          name: authorName,
          ...(post.author?.bio ? { description: post.author.bio } : {}),
          ...(post.author?.linkedIn ? { sameAs: [post.author.linkedIn] } : {}),
        },
        publisher: {
          '@id': `${siteUrl}/#organization`,
          '@type': 'Organization',
          name: siteMetadata.headerTitle,
          logo: {
            '@type': 'ImageObject',
            url: `${siteUrl}${siteMetadata.siteLogo}`,
          },
        },
        articleSection: post.categories.map((c) => c.name),
        keywords: post.tags.map((t) => t.name).join(', '),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <PostLayout content={mainContent} authorDetails={authorDetails} next={next} prev={prev} />
    </>
  )
}
