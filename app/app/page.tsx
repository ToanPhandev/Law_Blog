import { getRecentPosts } from '@/lib/posts'
import Main from './Main'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const posts = await getRecentPosts(5)

  const formattedPosts = posts.map((post) => ({
    slug: post.slug,
    date: post.createdAt.toISOString(),
    title: post.title,
    summary: post.excerpt || '',
    tags: post.tags.map((t) => t.name),
    coverImage: post.coverImage,
    categories: post.categories.map((c) => c.name),
  }))

  return <Main posts={formattedPosts} />
}
