'use client'

import { usePathname } from 'next/navigation'
import { slug } from 'github-slugger'
import { formatDate } from 'pliny/utils/formatDate'
import Link from '@/components/Link'
import Tag from '@/components/Tag'
import CategoryBadge from '@/components/CategoryBadge'
import Image from '@/components/Image'
import siteMetadata from '@/data/siteMetadata'

export interface PostListItem {
  slug: string
  path: string
  date: string
  title: string
  summary?: string
  tags?: string[]
  coverImage?: string | null
  categories?: string[]
}

interface PaginationProps {
  totalPages: number
  currentPage: number
}

interface ListLayoutProps {
  posts: PostListItem[]
  title: string
  initialDisplayPosts?: PostListItem[]
  pagination?: PaginationProps
  tagCounts?: Record<string, number>
}

function Pagination({ totalPages, currentPage }: PaginationProps) {
  const pathname = usePathname()
  const basePath = pathname
    .replace(/^\//, '') // Remove leading slash
    .replace(/\/page\/\d+\/?$/, '') // Remove any trailing /page
    .replace(/\/$/, '') // Remove trailing slash
  const prevPage = currentPage - 1 > 0
  const nextPage = currentPage + 1 <= totalPages

  return (
    <div className="space-y-2 pt-6 pb-8 md:space-y-5">
      <nav className="flex items-center justify-between">
        {!prevPage ? (
          <button
            className="inline-flex cursor-not-allowed items-center rounded-lg border border-gray-200 bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-400 opacity-60 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-600"
            disabled
          >
            &larr; Trang trước
          </button>
        ) : (
          <Link
            href={currentPage - 1 === 1 ? `/${basePath}/` : `/${basePath}/page/${currentPage - 1}`}
            rel="prev"
            className="btn-secondary"
          >
            &larr; Trang trước
          </Link>
        )}
        <span className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600 shadow-xs dark:border-gray-800 dark:bg-[#0f1a26] dark:text-gray-300">
          Trang {currentPage} / {totalPages}
        </span>
        {!nextPage ? (
          <button
            className="inline-flex cursor-not-allowed items-center rounded-lg border border-gray-200 bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-400 opacity-60 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-600"
            disabled
          >
            Trang sau &rarr;
          </button>
        ) : (
          <Link href={`/${basePath}/page/${currentPage + 1}`} rel="next" className="btn-secondary">
            Trang sau &rarr;
          </Link>
        )}
      </nav>
    </div>
  )
}

export default function ListLayoutWithTags({
  posts,
  title,
  initialDisplayPosts = [],
  pagination,
  tagCounts = {},
}: ListLayoutProps) {
  const pathname = usePathname()
  const tagKeys = Object.keys(tagCounts)
  const sortedTags = tagKeys.sort((a, b) => (tagCounts[b] || 0) - (tagCounts[a] || 0))

  const displayPosts = initialDisplayPosts.length > 0 ? initialDisplayPosts : posts

  return (
    <>
      <div>
        <div className="pt-6 pb-6">
          <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-gray-900 sm:hidden sm:text-4xl sm:leading-10 md:text-6xl md:leading-14 dark:text-gray-100">
            {title}
          </h1>
        </div>
        <div className="flex sm:space-x-24">
          {tagKeys.length > 0 && (
            <div className="hidden h-full max-h-screen max-w-[280px] min-w-[280px] flex-wrap overflow-auto rounded-sm bg-gray-50 pt-5 shadow-md sm:flex dark:bg-gray-900/70 dark:shadow-gray-800/40">
              <div className="px-6 py-4">
                {pathname.startsWith('/blog') ? (
                  <h3 className="font-bold text-[#0F2942] uppercase dark:text-[#F4D48B]">
                    All Posts
                  </h3>
                ) : (
                  <Link
                    href={`/blog`}
                    className="font-bold text-gray-700 uppercase transition-colors hover:text-[#0F2942] dark:text-gray-300 dark:hover:text-[#F4D48B]"
                  >
                    All Posts
                  </Link>
                )}
                <ul>
                  {sortedTags.map((t) => {
                    const isSelected = decodeURI(pathname.split('/tags/')[1] || '') === slug(t)
                    return (
                      <li key={t} className="my-3">
                        {isSelected ? (
                          <h3 className="inline px-3 py-2 text-sm font-bold text-[#0F2942] uppercase dark:text-[#F4D48B]">
                            {`${t} (${tagCounts[t]})`}
                          </h3>
                        ) : (
                          <Link
                            href={`/tags/${slug(t)}`}
                            className="px-3 py-2 text-sm font-medium text-gray-500 uppercase transition-colors hover:text-[#0F2942] dark:text-gray-400 dark:hover:text-[#F4D48B]"
                            aria-label={`Xem bài viết gắn thẻ ${t}`}
                          >
                            {`${t} (${tagCounts[t]})`}
                          </Link>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          )}
          <div className="flex-1">
            <ul>
              {displayPosts.length === 0 ? (
                <li className="py-8 text-gray-500">Chưa có bài viết nào trong mục này.</li>
              ) : (
                displayPosts.map((post) => {
                  const { path, date, title, summary, tags, categories, coverImage } = post
                  return (
                    <li key={path} className="py-8">
                      <article className="group">
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                          {/* Ảnh bìa bài viết nếu có */}
                          {coverImage && (
                            <Link
                              href={`/${path}`}
                              className="relative block aspect-video w-full shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-100 shadow-xs sm:w-48 md:w-56 dark:border-gray-800 dark:bg-gray-800"
                              aria-label={`Xem bài viết: ${title}`}
                            >
                              <Image
                                src={coverImage}
                                alt={title}
                                fill
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                                sizes="(max-width: 640px) 100vw, 224px"
                              />
                            </Link>
                          )}

                          <div className="flex-1 min-w-0 space-y-2.5">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-gray-500 dark:text-gray-400">
                              <time dateTime={date} suppressHydrationWarning>
                                {formatDate(date, siteMetadata.locale)}
                              </time>
                              {categories && categories.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {categories.map((cat) => (
                                    <CategoryBadge key={cat} name={cat} />
                                  ))}
                                </div>
                              )}
                            </div>

                            <h2 className="font-serif text-2xl font-bold tracking-tight">
                              <Link
                                href={`/${path}`}
                                className="text-[#0F2942] transition-colors duration-200 hover:text-[#B45309] hover:underline dark:text-slate-100 dark:hover:text-[#F4D48B]"
                              >
                                {title}
                              </Link>
                            </h2>

                            {summary && (
                              <div className="prose max-w-none text-gray-500 line-clamp-2 dark:text-gray-400">
                                {summary}
                              </div>
                            )}

                            {/* Hashtags từ khóa */}
                            {tags && tags.length > 0 && (
                              <div className="pt-1 flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-medium text-gray-400 dark:text-gray-500 mr-1">
                                  Từ khóa:
                                </span>
                                {tags.map((tag) => (
                                  <Tag key={tag} text={tag} />
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    </li>
                  )
                })
              )}
            </ul>
            {pagination && pagination.totalPages > 1 && (
              <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} />
            )}
          </div>
        </div>
      </div>
    </>
  )
}
