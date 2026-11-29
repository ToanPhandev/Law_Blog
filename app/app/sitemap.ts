import { MetadataRoute } from 'next'
import { slug as githubSlug } from 'github-slugger'
import { getAllPostSlugs, getAllCategoriesWithCount, getAllTagsWithCount } from '@/lib/posts'
import siteMetadata from '@/data/siteMetadata'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = siteMetadata.siteUrl.replace(/\/+$/, '')
  const [posts, categories, tagCounts] = await Promise.all([
    getAllPostSlugs(),
    getAllCategoriesWithCount(),
    getAllTagsWithCount(),
  ])

  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${siteUrl}/blog/`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/categories/`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/tags/`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${siteUrl}/about/`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
  ]

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${siteUrl}/categories/${encodeURIComponent(cat.slug)}/`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const tagRoutes: MetadataRoute.Sitemap = Object.entries(tagCounts)
    .filter(([, count]) => count > 0)
    .map(([tagName]) => ({
      url: `${siteUrl}/tags/${encodeURIComponent(githubSlug(tagName))}/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.6,
    }))

  const blogRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${siteUrl}/blog/${post.slug}/`,
    lastModified: post.updatedAt,
    changeFrequency: 'weekly',
    priority: 0.85,
  }))

  return [...staticRoutes, ...categoryRoutes, ...tagRoutes, ...blogRoutes]
}
