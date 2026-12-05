import { getAllCategoriesWithCount, getPaginatedPosts } from '@/lib/posts'
import Main from './Main'

export const revalidate = 3600
const POSTS_PER_PAGE = 5

export default async function Page(props: {
  searchParams?: Promise<{ page?: string; category?: string }>
}) {
  const searchParams = await props.searchParams

  const pageNumber = parseInt(searchParams?.page || '1', 10)
  const page = isNaN(pageNumber) || pageNumber < 1 ? 1 : pageNumber
  const activeCategory = searchParams?.category?.trim() || null

  const [{ posts, totalPages, currentPage }, categories] = await Promise.all([
    getPaginatedPosts(page, POSTS_PER_PAGE, 'vi', activeCategory || undefined),
    getAllCategoriesWithCount(),
  ])

  const formattedPosts = posts.map((post) => ({
    slug: post.slug,
    date: new Date(post.createdAt).toISOString(),
    title: post.title,
    titleEn: post.titleEn,
    summary: post.excerpt || '',
    summaryEn: post.excerptEn || '',
    tags: post.tags.map((t) => t.name),
    coverImage: post.coverImage,
    categories: post.categories,
    authorName: post.author?.name || '',
    readingMinutes: post.readingMinutes,
    readingMinutesEn: post.readingMinutesEn,
  }))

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
