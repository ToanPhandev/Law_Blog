import ListLayoutWithTags from '@/layouts/ListLayoutWithTags'
import { getPostsByTag, getAllTagsWithCount } from '@/lib/posts'
import { notFound } from 'next/navigation'

const POSTS_PER_PAGE = 5
export const dynamic = 'force-dynamic'

export default async function TagPaginationPage(props: {
  params: Promise<{ tag: string; page: string }>
}) {
  const params = await props.params
  const tag = decodeURI(params.tag)
  const pageNumber = parseInt(params.page, 10)

  if (isNaN(pageNumber) || pageNumber <= 0) {
    return notFound()
  }

  const [{ posts, totalPages, currentPage }, tagCounts] = await Promise.all([
    getPostsByTag(tag, pageNumber, POSTS_PER_PAGE),
    getAllTagsWithCount(),
  ])

  if (pageNumber > totalPages) {
    return notFound()
  }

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
      title={`Chủ đề: #${tag}`}
      tagCounts={tagCounts}
    />
  )
}
