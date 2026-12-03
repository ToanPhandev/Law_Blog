import { cookies } from 'next/headers'
import { getAllCategoriesWithCount, getPaginatedPosts } from '@/lib/posts'
import { estimateReadingMinutes } from '@/lib/utils'
import Main from './Main'

export const revalidate = 30
const POSTS_PER_PAGE = 5

export default async function Page(props: {
  searchParams?: Promise<{ page?: string; category?: string }>
}) {
  const searchParams = await props.searchParams
  const cookieStore = await cookies()
  const locale = cookieStore.get('NEXT_LOCALE')?.value || 'vi'

  const pageNumber = parseInt(searchParams?.page || '1', 10)
  const page = isNaN(pageNumber) || pageNumber < 1 ? 1 : pageNumber
  const activeCategory = searchParams?.category?.trim() || null

  const [{ posts, totalPages, currentPage }, categories] = await Promise.all([
    getPaginatedPosts(page, POSTS_PER_PAGE, locale, activeCategory || undefined),
    getAllCategoriesWithCount(),
  ])

  const formattedPosts = posts.map((post) => {
    const content = locale === 'en' && post.contentEn ? post.contentEn : post.content
    return {
      slug: post.slug,
      date: post.createdAt.toISOString(),
      title: locale === 'en' && post.titleEn ? post.titleEn : post.title,
      summary: (locale === 'en' && post.excerptEn ? post.excerptEn : post.excerpt) || '',
      tags: post.tags.map((t) => t.name),
      coverImage: post.coverImage,
      categories: post.categories,
      authorName: post.author?.name || '',
      readingMinutes: estimateReadingMinutes(content),
    }
  })

  const pagination = {
    currentPage,
    totalPages,
  }

  return (
    <Main
      posts={formattedPosts}
      pagination={pagination}
      categories={categories}
      activeCategory={activeCategory}
    />
  )
}
