import { getPaginatedPosts } from '@/lib/posts'
import Main from './Main'

export const revalidate = 30
const POSTS_PER_PAGE = 5

export default async function Page(props: {
  searchParams?: Promise<{ page?: string }>
}) {
  const searchParams = await props.searchParams
  const pageNumber = parseInt(searchParams?.page || '1', 10)
  const page = isNaN(pageNumber) || pageNumber < 1 ? 1 : pageNumber

  const { posts, totalPages, currentPage } = await getPaginatedPosts(page, POSTS_PER_PAGE)

  const formattedPosts = posts.map((post) => ({
    slug: post.slug,
    date: post.createdAt.toISOString(),
    title: post.title,
    summary: post.excerpt || '',
    tags: post.tags.map((t) => t.name),
    coverImage: post.coverImage,
    categories: post.categories.map((c) => c.name),
  }))

  const pagination = {
    currentPage,
    totalPages,
  }

  return <Main posts={formattedPosts} pagination={pagination} />
}

