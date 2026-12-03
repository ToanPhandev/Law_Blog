import { cookies } from 'next/headers'
import { getPostsByTag, getAllTagsWithCount, getAllCategoriesWithCount } from '@/lib/posts'
import ListLayoutWithTags from '@/layouts/ListLayoutWithTags'
import { estimateReadingMinutes } from '@/lib/utils'
import { genPageMetadata } from 'app/seo'
import { Metadata } from 'next'

const POSTS_PER_PAGE = 5
export const revalidate = 30

export async function generateMetadata(props: {
  params: Promise<{ tag: string }>
}): Promise<Metadata> {
  const params = await props.params
  const tag = decodeURI(params.tag)
  return genPageMetadata({
    title: `Chủ đề: #${tag}`,
    description: `Các bài viết pháp lý thuộc chuyên đề #${tag}`,
    canonicalPath: `/tags/${encodeURIComponent(tag)}/`,
  })
}

export default async function TagPage(props: {
  params: Promise<{ tag: string }>
  searchParams?: Promise<{ page?: string }>
}) {
  const params = await props.params
  const searchParams = await props.searchParams
  const tag = decodeURI(params.tag)
  const cookieStore = await cookies()
  const locale = cookieStore.get('NEXT_LOCALE')?.value || 'vi'

  const page = searchParams?.page ? parseInt(searchParams.page, 10) : 1
  const pageNumber = isNaN(page) || page < 1 ? 1 : page
  const title = locale === 'en' ? `Topic: #${tag}` : `Chủ đề: #${tag}`

  const [{ posts, totalPages, currentPage }, tagCounts, allCategories] = await Promise.all([
    getPostsByTag(tag, pageNumber, POSTS_PER_PAGE, locale),
    getAllTagsWithCount(),
    getAllCategoriesWithCount(),
  ])

  const formattedPosts = posts.map((p) => ({
    slug: p.slug,
    path: `blog/${p.slug}`,
    date: p.createdAt.toISOString(),
    title: locale === 'en' && p.titleEn ? p.titleEn : p.title,
    summary: (locale === 'en' && p.excerptEn ? p.excerptEn : p.excerpt) || '',
    tags: p.tags.map((t) => t.name),
    coverImage: p.coverImage,
    categories: p.categories,
    authorName: p.author?.name || '',
    readingMinutes: estimateReadingMinutes(
      locale === 'en' && p.contentEn ? p.contentEn : p.content
    ),
  }))

  const pagination = {
    currentPage,
    totalPages,
  }

  return (
    <ListLayoutWithTags
      posts={formattedPosts}
      initialDisplayPosts={formattedPosts}
      pagination={pagination}
      title={title}
      tagCounts={tagCounts}
      categoryList={allCategories}
    />
  )
}
