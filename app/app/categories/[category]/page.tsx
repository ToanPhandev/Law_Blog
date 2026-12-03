import { cookies } from 'next/headers'
import { getPostsByCategory, getAllCategoriesWithCount, getAllCategorySlugs } from '@/lib/posts'
import ListLayoutWithTags from '@/layouts/ListLayoutWithTags'
import { estimateReadingMinutes } from '@/lib/utils'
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
  const cookieStore = await cookies()
  const locale = cookieStore.get('NEXT_LOCALE')?.value || 'vi'

  const { category } = await getPostsByCategory(categorySlug, 1, 1, locale)
  const title =
    (locale === 'en' && category?.nameEn ? category.nameEn : category?.name) || categorySlug

  return genPageMetadata({
    title: locale === 'en' ? `Category: ${title}` : `Chuyên mục: ${title}`,
    description:
      locale === 'en'
        ? `In-depth legal articles and analyses in ${title}`
        : `Danh sách các bài viết pháp lý chuyên sâu thuộc chuyên mục ${title}`,
    canonicalPath: `/categories/${encodeURIComponent(categorySlug)}/`,
  })
}

export default async function CategoryPage(props: {
  params: Promise<{ category: string }>
  searchParams?: Promise<{ page?: string }>
}) {
  const params = await props.params
  const searchParams = await props.searchParams
  const categorySlug = decodeURI(params.category)
  const cookieStore = await cookies()
  const locale = cookieStore.get('NEXT_LOCALE')?.value || 'vi'

  const page = searchParams?.page ? parseInt(searchParams.page, 10) : 1
  const pageNumber = isNaN(page) || page < 1 ? 1 : page

  const [{ category, posts, totalPages, currentPage }, allCategories] = await Promise.all([
    getPostsByCategory(categorySlug, pageNumber, POSTS_PER_PAGE, locale),
    getAllCategoriesWithCount(),
  ])

  if (!category) {
    return notFound()
  }

  const categoryDisplayName = locale === 'en' && category.nameEn ? category.nameEn : category.name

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
      title={`${locale === 'en' ? 'Category' : 'Chuyên mục'}: ${categoryDisplayName}`}
      categoryList={allCategories}
    />
  )
}
