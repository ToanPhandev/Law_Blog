import { cookies } from 'next/headers'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import siteMetadata from '@/data/siteMetadata'
import PostLayout from '@/layouts/PostLayout'
import { getPostBySlug, incrementPostView } from '@/lib/posts'

export const revalidate = 30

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
  const cookieStore = await cookies()
  const locale = cookieStore.get('NEXT_LOCALE')?.value || 'vi'
  const isEnglish = locale === 'en' && Boolean(post.titleEn)

  const publishedAt = new Date(post.createdAt).toISOString()
  const modifiedAt = new Date(post.updatedAt).toISOString()

  const siteUrl = siteMetadata.siteUrl.replace(/\/$/, '')
  const rawImage = post.coverImage || siteMetadata.socialBanner
  const imageUrl =
    rawImage.startsWith('http://') || rawImage.startsWith('https://')
      ? rawImage
      : `${siteUrl}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`

  const cleanTitle = post.title?.trim() || ''
  const cleanSeoTitle = post.seoTitle?.trim() || ''
  const cleanTitleEn = post.titleEn?.trim() || ''
  const cleanSeoTitleEn = post.seoTitleEn?.trim() || ''

  const metaTitle =
    (isEnglish && cleanSeoTitleEn
      ? cleanSeoTitleEn
      : isEnglish && cleanTitleEn
        ? cleanTitleEn
        : cleanSeoTitle) ||
    cleanTitle ||
    siteMetadata.title

  const cleanExcerpt = post.excerpt?.trim() || ''
  const cleanSeoDescription = post.seoDescription?.trim() || ''
  const cleanExcerptEn = post.excerptEn?.trim() || ''
  const cleanSeoDescriptionEn = post.seoDescriptionEn?.trim() || ''

  const metaDescription =
    (isEnglish && cleanSeoDescriptionEn
      ? cleanSeoDescriptionEn
      : isEnglish && cleanExcerptEn
        ? cleanExcerptEn
        : cleanSeoDescription) ||
    cleanExcerpt ||
    siteMetadata.description

  const postUrl = `${siteUrl}/blog/${post.slug}`

  const ogImages = [
    {
      url: imageUrl,
      width: 1200,
      height: 630,
      alt: metaTitle,
    },
  ]

  return {
    title: metaTitle,
    description: metaDescription,
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      siteName: siteMetadata.title,
      locale: isEnglish ? 'en_US' : 'vi_VN',
      type: 'article',
      publishedTime: publishedAt,
      modifiedTime: modifiedAt,
      url: postUrl,
      images: ogImages,
      authors: [post.author?.name || siteMetadata.author],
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
  const cookieStore = await cookies()
  const locale = cookieStore.get('NEXT_LOCALE')?.value || 'vi'

  const hasEnglishVersion = Boolean(post.titleEn && post.contentEn)
  const isEnglish = locale === 'en' && hasEnglishVersion

  const activeTitle = isEnglish && post.titleEn ? post.titleEn : post.title
  const activeContent = isEnglish && post.contentEn ? post.contentEn : post.content

  // Tăng lượt xem tự động ngầm
  incrementPostView(slug)

  const authorDetails = [
    {
      name: post.author?.name || (isEnglish ? 'Attorney in charge' : 'Luật sư phụ trách'),
      avatar: post.author?.avatar,
      bio: post.author?.bio,
      linkedIn: post.author?.linkedIn,
    },
  ]

  const mainContent = {
    slug: post.slug,
    date: post.createdAt.toISOString(),
    title: activeTitle,
    titleEn: post.titleEn,
    content: post.content,
    contentEn: post.contentEn,
    hasEnglishVersion,
    isEnglishMode: locale === 'en',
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

  return (
    <PostLayout content={mainContent} authorDetails={authorDetails} next={next} prev={prev} />
  )
}
