import { getPostsByTag, getAllTagsWithCount } from '@/lib/posts'
import ListLayoutWithTags from '@/layouts/ListLayoutWithTags'
import { genPageMetadata } from 'app/seo'
import { Metadata } from 'next'

const POSTS_PER_PAGE = 5
export const dynamic = 'force-dynamic'

export async function generateMetadata(props: {
  params: Promise<{ tag: string }>
}): Promise<Metadata> {
  const params = await props.params
  const tag = decodeURI(params.tag)
  return genPageMetadata({
    title: `Chủ đề: #${tag}`,
    description: `Các bài viết pháp lý thuộc chuyên đề #${tag}`,
  })
}

export default async function TagPage(props: { params: Promise<{ tag: string }> }) {
  const params = await props.params
  const tag = decodeURI(params.tag)
  const title = `Chủ đề: #${tag}`

  const [{ posts, totalPages, currentPage }, tagCounts] = await Promise.all([
    getPostsByTag(tag, 1, POSTS_PER_PAGE),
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
      title={title}
      tagCounts={tagCounts}
    />
  )
}
