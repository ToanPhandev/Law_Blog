import { getRecentPosts } from '@/lib/posts'
import siteMetadata from '@/data/siteMetadata'

export const revalidate = 300

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export async function GET() {
  const siteUrl = siteMetadata.siteUrl.replace(/\/+$/, '')
  const posts = await getRecentPosts(30, 'vi')

  const itemsXml = posts
    .map((post) => {
      const postUrl = `${siteUrl}/blog/${post.slug}/`
      const description =
        post.seoDescription?.trim() || post.excerpt?.trim() || siteMetadata.description
      const categoriesXml = post.categories
        .map((c) => `      <category>${escapeXml(c.name)}</category>`)
        .join('\n')

      return `    <item>
      <guid isPermaLink="true">${escapeXml(postUrl)}</guid>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(postUrl)}</link>
      <description>${escapeXml(description)}</description>
      <pubDate>${new Date(post.createdAt).toUTCString()}</pubDate>
${categoriesXml ? `${categoriesXml}\n` : ''}    </item>`
    })
    .join('\n')

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteMetadata.headerTitle)}</title>
    <link>${escapeXml(`${siteUrl}/`)}</link>
    <description>${escapeXml(siteMetadata.description)}</description>
    <language>${escapeXml(siteMetadata.language || 'vi-VN')}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(`${siteUrl}/feed.xml`)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`

  return new Response(rssXml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  })
}
