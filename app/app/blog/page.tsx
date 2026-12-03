import { cookies } from 'next/headers'
import { getPaginatedPosts, getAllTagsWithCount, getAllCategoriesWithCount } from '@/lib/posts'
import { genPageMetadata } from 'app/seo'
import ListLayoutWithTags from '@/layouts/ListLayoutWithTags'
import { estimateReadingMinutes } from '@/lib/utils'

const POSTS_PER_PAGE = 5

export const metadata = genPageMetadata({
  title: 'Bài viết pháp lý',
  description:
    'Tổng hợp các bài viết phân tích bản án, bình luận luật mới và tình huống pháp lý thực tiễn từ Công Nhân Pháp Lý.',
  canonicalPath: '/blog/',
})
export const revalidate = 30

export default async function BlogPage(props: { searchParams?: Promise<{ page?: string }> }) {
  const searchParams = await props.searchParams
  const cookieStore = await cookies()
  const locale = cookieStore.get('NEXT_LOCALE')?.value || 'vi'

  const page = searchParams?.page ? parseInt(searchParams.page, 10) : 1
  const pageNumber = isNaN(page) || page < 1 ? 1 : page

  const [{ posts, totalPages, currentPage }, tagCounts, allCategories] = await Promise.all([
    getPaginatedPosts(pageNumber, POSTS_PER_PAGE, locale),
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
      title={locale === 'en' ? 'All Articles' : 'Tất cả bài viết'}
      tagCounts={tagCounts}
      categoryList={allCategories}
    />
  )
}
