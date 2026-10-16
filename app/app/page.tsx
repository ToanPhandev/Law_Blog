import { cookies } from 'next/headers'
import { getPaginatedPosts } from '@/lib/posts'
import Main from './Main'

export const revalidate = 30
const POSTS_PER_PAGE = 5

export default async function Page(props: { searchParams?: Promise<{ page?: string }> }) {
  const searchParams = await props.searchParams
  const cookieStore = await cookies()
  const locale = cookieStore.get('NEXT_LOCALE')?.value || 'vi'

  const pageNumber = parseInt(searchParams?.page || '1', 10)
  const page = isNaN(pageNumber) || pageNumber < 1 ? 1 : pageNumber

  const { posts, totalPages, currentPage } = await getPaginatedPosts(page, POSTS_PER_PAGE, locale)

  const formattedPosts = posts.map((post) => ({
    slug: post.slug,
    date: post.createdAt.toISOString(),
    title: locale === 'en' && post.titleEn ? post.titleEn : post.title,
    summary: (locale === 'en' && post.excerptEn ? post.excerptEn : post.excerpt) || '',
    tags: post.tags.map((t) => t.name),
    coverImage: post.coverImage,
    categories: post.categories.map((c) => (locale === 'en' && c.nameEn ? c.nameEn : c.name)),
  }))

  const pagination = {
    currentPage,
    totalPages,
  }

  return <Main posts={formattedPosts} pagination={pagination} />
}
