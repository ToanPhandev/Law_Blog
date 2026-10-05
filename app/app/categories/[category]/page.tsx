import { getPostsByCategory, getAllCategoriesWithCount, getAllCategorySlugs } from '@/lib/posts'
import ListLayoutWithTags from '@/layouts/ListLayoutWithTags'
import { genPageMetadata } from 'app/seo'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'

const POSTS_PER_PAGE = 5
export const revalidate = 30

export async function generateStaticParams() {
  const slugs = await getAllCategorySlugs()
  return slugs.map((item) => ({
    category: item.slug,
  }))
}

export async function generateMetadata(props: {
  params: Promise<{ category: string }>
}): Promise<Metadata> {
  const params = await props.params
  const categorySlug = decodeURI(params.category)
  const { category } = await getPostsByCategory(categorySlug, 1, 1)

  const title = category?.name || categorySlug
  return genPageMetadata({
    title: `Chuyên mục: ${title}`,
    description: `Danh sách các bài viết pháp lý chuyên sâu thuộc chuyên mục ${title}`,
  })
}

export default async function CategoryPage(props: {
  params: Promise<{ category: string }>
  searchParams?: Promise<{ page?: string }>
}) {
  const params = await props.params
  const searchParams = await props.searchParams
  const categorySlug = decodeURI(params.category)

  const page = searchParams?.page ? parseInt(searchParams.page, 10) : 1
  const pageNumber = isNaN(page) || page < 1 ? 1 : page

  const [{ category, posts, totalPages, currentPage }, allCategories] = await Promise.all([
    getPostsByCategory(categorySlug, pageNumber, POSTS_PER_PAGE),
    getAllCategoriesWithCount(),
  ])

  if (!category) {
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
      title={`Chuyên mục: ${category.name}`}
      categoryList={allCategories}
    />
  )
}
