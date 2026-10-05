import { getPaginatedPosts, getAllTagsWithCount, getAllCategoriesWithCount } from '@/lib/posts'
import { genPageMetadata } from 'app/seo'
import ListLayoutWithTags from '@/layouts/ListLayoutWithTags'

const POSTS_PER_PAGE = 5

export const metadata = genPageMetadata({ title: 'Bài viết pháp lý' })
export const revalidate = 30

export default async function BlogPage(props: { searchParams?: Promise<{ page?: string }> }) {
  const searchParams = await props.searchParams
  const page = searchParams?.page ? parseInt(searchParams.page, 10) : 1
  const pageNumber = isNaN(page) || page < 1 ? 1 : page

  const [{ posts, totalPages, currentPage }, tagCounts, allCategories] = await Promise.all([
    getPaginatedPosts(pageNumber, POSTS_PER_PAGE),
    getAllTagsWithCount(),
    getAllCategoriesWithCount(),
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
      categoryList={allCategories}
    />
  )
}
