import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import siteMetadata from '@/data/siteMetadata'
import PostLayout from '@/layouts/PostLayout'
import { getPostBySlug, incrementPostView } from '@/lib/posts'

export const revalidate = 30

export async function generateMetadata(props: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata | undefined> {
  const params = await props.params
  const slug = decodeURI(params.slug.join('/'))
  const result = await getPostBySlug(slug)

  if (!result?.post) {
    return
  }

  const post = result.post
  const publishedAt = new Date(post.createdAt).toISOString()
  const modifiedAt = new Date(post.updatedAt).toISOString()

  const rawImage = post.coverImage || siteMetadata.socialBanner
  const imageUrl =
    rawImage.startsWith('http://') || rawImage.startsWith('https://')
      ? rawImage
      : `${siteMetadata.siteUrl.replace(/\/$/, '')}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`

  const ogImages = [
    {
      url: imageUrl,
      width: 1200,
      height: 630,
      alt: post.seoTitle || post.title,
    },
  ]

  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || siteMetadata.description,
    openGraph: {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt || siteMetadata.description,
      siteName: siteMetadata.title,
      locale: 'vi_VN',
      type: 'article',
      publishedTime: publishedAt,
      modifiedTime: modifiedAt,
      url: `/blog/${post.slug}`,
      images: ogImages,
      authors: [post.author?.name || siteMetadata.author],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt || siteMetadata.description,
      images: [imageUrl],
    },
  }
}

export default async function Page(props: { params: Promise<{ slug: string[] }> }) {
  const params = await props.params
  const slug = decodeURI(params.slug.join('/'))

  const result = await getPostBySlug(slug)
  if (!result?.post) {
    return notFound()
  }

  const { post, prevPost, nextPost } = result

  // Tăng lượt xem tự động ngầm
  incrementPostView(slug)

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
    date: post.createdAt.toISOString(),
    title: post.title,
    tags: post.tags.map((t) => t.name),
    coverImage: post.coverImage,
    categories: post.categories.map((c) => c.name),
    viewCount: post.viewCount,
    legalDocs: post.legalDocs,
  }

  const prev = prevPost ? { path: `blog/${prevPost.slug}`, title: prevPost.title } : undefined
  const next = nextPost ? { path: `blog/${nextPost.slug}`, title: nextPost.title } : undefined

  return (
    <PostLayout content={mainContent} authorDetails={authorDetails} next={next} prev={prev}>
      <div
        className="prose dark:prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </PostLayout>
  )
}
