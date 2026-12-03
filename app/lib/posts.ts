import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { prisma } from '@law-blog/database'

async function withRetry<T>(fn: () => Promise<T>, retries = 2, delayMs = 300): Promise<T> {
  let lastError: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)))
      }
    }
  }
  throw lastError
}

export interface PostWithRelations {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  coverImage: string | null
  published: boolean
  viewCount: number
  seoTitle: string | null
  seoDescription: string | null
  titleEn?: string | null
  excerptEn?: string | null
  contentEn?: string | null
  seoTitleEn?: string | null
  seoDescriptionEn?: string | null
  createdAt: Date
  updatedAt: Date
  author: {
    id: string
    name: string | null
    email: string
    avatar: string | null
    bio: string | null
    linkedIn?: string | null
  }
  categories: {
    id: string
    name: string
    nameEn?: string | null
    slug: string
  }[]
  tags: {
    id: string
    name: string
    slug: string
  }[]
  legalDocs?: {
    id: string
    title: string
    slug: string
    documentNo: string | null
    issuingBody: string | null
    effectiveDate: Date | null
    pdfUrl: string | null
    content: string | null
  }[]
}

/**
 * Lấy danh sách bài viết mới nhất cho Trang chủ
 */
export async function getRecentPosts(limit = 5, locale = 'vi'): Promise<PostWithRelations[]> {
  try {
    const where =
      locale === 'en'
        ? { published: true, AND: [{ titleEn: { not: null } }, { titleEn: { not: '' } }] }
        : { published: true }

    const posts = await prisma.post.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        author: {
          select: { id: true, name: true, email: true, avatar: true, bio: true, linkedIn: true },
        },
        categories: true,
        tags: true,
      },
    })
    return posts as unknown as PostWithRelations[]
  } catch (error) {
    console.error('Lỗi khi lấy danh sách bài viết mới nhất:', error)
    return []
  }
}

/**
 * Lấy danh sách bài viết phân trang cho Trang chủ / Trang Blog (/blog)
 */
export async function getPaginatedPosts(
  page = 1,
  perPage = 5,
  locale = 'vi',
  categorySlug?: string
) {
  try {
    const where: Record<string, unknown> =
      locale === 'en'
        ? { published: true, AND: [{ titleEn: { not: null } }, { titleEn: { not: '' } }] }
        : { published: true }

    if (categorySlug) {
      where.categories = { some: { slug: categorySlug } }
    }

    const totalPosts = await prisma.post.count({ where })

    const totalPages = Math.ceil(totalPosts / perPage) || 1
    const currentPage = Math.max(1, Math.min(page, totalPages))
    const skip = (currentPage - 1) * perPage

    const posts = await prisma.post.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: perPage,
      include: {
        author: {
          select: { id: true, name: true, email: true, avatar: true, bio: true, linkedIn: true },
        },
        categories: true,
        tags: true,
      },
    })

    return {
      posts: posts as unknown as PostWithRelations[],
      totalPosts,
      totalPages,
      currentPage,
    }
  } catch (error) {
    console.error('Lỗi khi phân trang bài viết:', error)
    return {
      posts: [],
      totalPosts: 0,
      totalPages: 1,
      currentPage: 1,
    }
  }
}

/**
 * Lấy chi tiết một bài viết theo slug
 */
export const getPostBySlug = cache(async (slug: string) => {
  try {
    const post = await withRetry(() =>
      prisma.post.findUnique({
        where: { slug },
        include: {
          author: {
            select: { id: true, name: true, email: true, avatar: true, bio: true, linkedIn: true },
          },
          categories: true,
          tags: true,
          legalDocs: true,
        },
      })
    )

    if (!post) return null

    // Lấy bài viết trước & sau để điều hướng
    const [prevPost, nextPost] = await withRetry(() =>
      Promise.all([
        prisma.post.findFirst({
          where: { published: true, createdAt: { lt: post.createdAt } },
          orderBy: { createdAt: 'desc' },
          select: { title: true, titleEn: true, slug: true },
        }),
        prisma.post.findFirst({
          where: { published: true, createdAt: { gt: post.createdAt } },
          orderBy: { createdAt: 'asc' },
          select: { title: true, titleEn: true, slug: true },
        }),
      ])
    )

    return {
      post: post as unknown as PostWithRelations,
      prevPost,
      nextPost,
    }
  } catch (error) {
    console.error('Lỗi khi lấy chi tiết bài viết:', error)
    throw error
  }
})

/**
 * Tự động tăng lượt xem bài viết & lưu vết thống kê theo ngày
 */
export async function incrementPostView(slug: string) {
  try {
    const updatedPost = await prisma.post.update({
      where: { slug },
      data: { viewCount: { increment: 1 } },
      select: { id: true },
    })

    // Lấy ngày hiện tại ở dạng 00:00:00 UTC/Local date
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Ghi nhận hoặc cộng dồn vào bảng PostViewStat
    await prisma.postViewStat.upsert({
      where: {
        postId_date: {
          postId: updatedPost.id,
          date: today,
        },
      },
      update: {
        views: { increment: 1 },
      },
      create: {
        postId: updatedPost.id,
        date: today,
        views: 1,
      },
    })
  } catch (error) {
    console.error('Lỗi tăng lượt xem bài viết:', error)
  }
}

/**
 * Lấy danh sách tất cả các thẻ Tag kèm số lượng bài viết
 */
export const getAllTagsWithCount = cache(async () => {
  try {
    const tags = await prisma.tag.findMany({
      include: {
        posts: {
          select: { published: true },
        },
      },
      orderBy: { name: 'asc' },
    })

    const tagCounts: Record<string, number> = {}
    tags.forEach((tag) => {
      tagCounts[tag.name] = tag.posts.filter((p) => p.published).length
    })

    return tagCounts
  } catch (error) {
    console.error('Lỗi khi lấy thống kê thẻ tag:', error)
    return {}
  }
})

/**
 * Lấy danh sách bài viết theo thẻ Tag
 */
export async function getPostsByTag(tagSlug: string, page = 1, perPage = 5, locale = 'vi') {
  try {
    const where =
      locale === 'en'
        ? {
            published: true,
            tags: { some: { slug: tagSlug } },
            AND: [{ titleEn: { not: null } }, { titleEn: { not: '' } }],
          }
        : {
            published: true,
            tags: { some: { slug: tagSlug } },
          }

    const totalPosts = await prisma.post.count({ where })

    const totalPages = Math.ceil(totalPosts / perPage) || 1
    const currentPage = Math.max(1, Math.min(page, totalPages))
    const skip = (currentPage - 1) * perPage

    const posts = await prisma.post.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: perPage,
      include: {
        author: {
          select: { id: true, name: true, email: true, avatar: true, bio: true, linkedIn: true },
        },
        categories: true,
        tags: true,
      },
    })

    return {
      posts: posts as unknown as PostWithRelations[],
      totalPosts,
      totalPages,
      currentPage,
    }
  } catch (error) {
    console.error('Lỗi khi lấy bài viết theo tag:', error)
    return {
      posts: [],
      totalPosts: 0,
      totalPages: 1,
      currentPage: 1,
    }
  }
}

/**
 * Lấy dữ liệu bài viết phục vụ tính năng tìm kiếm
 */
export async function getSearchDocuments() {
  try {
    const posts = await prisma.post.findMany({
      where: { published: true },
      select: {
        title: true,
        titleEn: true,
        slug: true,
        excerpt: true,
        excerptEn: true,
        coverImage: true,
        createdAt: true,
        tags: { select: { name: true } },
        categories: { select: { id: true, name: true, nameEn: true, slug: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return posts.map((post) => ({
      id: post.slug,
      slug: post.slug,
      title: post.title,
      titleEn: post.titleEn,
      excerpt: post.excerpt || '',
      excerptEn: post.excerptEn || '',
      coverImage: post.coverImage,
      tags: post.tags.map((t) => t.name),
      categories: post.categories,
      url: `/blog/${post.slug}/`,
      date: post.createdAt.toISOString(),
    }))
  } catch (error) {
    console.error('Lỗi tạo tài liệu tìm kiếm:', error)
    return []
  }
}

/**
 * Lấy tất cả các slug để tạo Sitemap
 */
export async function getAllPostSlugs() {
  try {
    return await prisma.post.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
    })
  } catch (error) {
    console.error('Lỗi lấy danh sách slug cho sitemap:', error)
    return []
  }
}

const getCachedCategoriesWithCount = unstable_cache(
  async () => {
    const categories = await prisma.category.findMany({
      include: {
        posts: {
          select: { published: true },
        },
      },
      orderBy: { name: 'asc' },
    })

    return categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      nameEn: cat.nameEn,
      slug: cat.slug,
      count: cat.posts.filter((p) => p.published).length,
    }))
  },
  ['all-categories-with-count'],
  { revalidate: 60 }
)

/**
 * Lấy danh sách tất cả các Chuyên mục kèm số lượng bài viết đã xuất bản
 */
export const getAllCategoriesWithCount = cache(async () => {
  try {
    return await getCachedCategoriesWithCount()
  } catch (error) {
    console.error('Lỗi khi lấy danh sách chuyên mục:', error)
    return []
  }
})

/**
 * Lấy danh sách bài viết theo Chuyên mục (hỗ trợ phân trang)
 */
export async function getPostsByCategory(
  categorySlug: string,
  page = 1,
  perPage = 5,
  locale = 'vi'
) {
  try {
    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
      select: { id: true, name: true, nameEn: true, slug: true },
    })

    if (!category) {
      return {
        category: null,
        posts: [],
        totalPosts: 0,
        totalPages: 1,
        currentPage: 1,
      }
    }

    const where =
      locale === 'en'
        ? {
            published: true,
            categories: { some: { slug: categorySlug } },
            AND: [{ titleEn: { not: null } }, { titleEn: { not: '' } }],
          }
        : {
            published: true,
            categories: { some: { slug: categorySlug } },
          }

    const totalPosts = await prisma.post.count({ where })

    const totalPages = Math.ceil(totalPosts / perPage) || 1
    const currentPage = Math.max(1, Math.min(page, totalPages))
    const skip = (currentPage - 1) * perPage

    const posts = await prisma.post.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: perPage,
      include: {
        author: {
          select: { id: true, name: true, email: true, avatar: true, bio: true, linkedIn: true },
        },
        categories: true,
        tags: true,
      },
    })

    return {
      category,
      posts: posts as unknown as PostWithRelations[],
      totalPosts,
      totalPages,
      currentPage,
    }
  } catch (error) {
    console.error('Lỗi khi lấy bài viết theo chuyên mục:', error)
    return {
      category: null,
      posts: [],
      totalPosts: 0,
      totalPages: 1,
      currentPage: 1,
    }
  }
}

/**
 * Lấy tất cả các slug chuyên mục
 */
export async function getAllCategorySlugs() {
  try {
    return await prisma.category.findMany({
      select: { slug: true },
    })
  } catch (error) {
    console.error('Lỗi lấy danh sách slug chuyên mục:', error)
    return []
  }
}
