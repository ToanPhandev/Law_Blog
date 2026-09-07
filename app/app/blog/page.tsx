import { getPaginatedPosts, getAllTagsWithCount } from '@/lib/posts'
import { genPageMetadata } from 'app/seo'
import ListLayoutWithTags from '@/layouts/ListLayoutWithTags'

const POSTS_PER_PAGE = 5

export const metadata = genPageMetadata({ title: 'Bài viết pháp lý' })
export const dynamic = 'force-dynamic'

export default async function BlogPage() {
  const [{ posts, totalPages, currentPage }, tagCounts] = await Promise.all([
    getPaginatedPosts(1, POSTS_PER_PAGE),
    getAllTagsWithCount(),
  ])

  const formattedPosts = posts.map((p) => ({
    slug: p.slug,
    path: `blog/${p.slug}`,
    date: p.createdAt.toISOString(),
    title: p.title,
    summary: p.excerpt || '',
    tags: p.tags.map((t) => t.name),
    coverImage: p.coverImage,
    categories: p.categories.map((c) => c.name),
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
      title="Tất cả bài viết"
      tagCounts={tagCounts}
    />
  )
}
