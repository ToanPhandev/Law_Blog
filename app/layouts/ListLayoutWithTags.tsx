'use client'

import { formatDate } from 'pliny/utils/formatDate'
import Link from '@/components/Link'
import Image from '@/components/Image'
import ArticleCoverFallback from '@/components/ArticleCoverFallback'
import siteMetadata from '@/data/siteMetadata'
import Pagination from '@/components/Pagination'
import { useLanguage } from '@/lib/i18n/LanguageContext'

export interface PostListItem {
  slug: string
  path: string
  date: string
  title: string
  summary?: string
  tags?: string[]
  coverImage?: string | null
  categories?: (string | { id?: string; name: string; nameEn?: string | null; slug?: string })[]
  authorName?: string
  readingMinutes?: number
}

interface PaginationProps {
  totalPages: number
  currentPage: number
}

export interface CategoryItem {
  id?: string
  name: string
  slug: string
  count?: number
}

interface ListLayoutProps {
  posts: PostListItem[]
  title: string
  initialDisplayPosts?: PostListItem[]
  pagination?: PaginationProps
  tagCounts?: Record<string, number>
  categoryList?: CategoryItem[]
}

export default function ListLayoutWithTags({
  posts,
  title,
  initialDisplayPosts = [],
  pagination,
}: ListLayoutProps) {
  const { t, locale } = useLanguage()
  const displayPosts = initialDisplayPosts.length > 0 ? initialDisplayPosts : posts
  const dateLocale = locale === 'en' ? 'en-US' : 'vi-VN'
  const isFirstPage = !pagination || pagination.currentPage === 1
  const featuredPost = isFirstPage && displayPosts.length > 0 ? displayPosts[0] : null
  const listPosts = featuredPost ? displayPosts.slice(1) : displayPosts

  const getCategoryLabel = (categories: PostListItem['categories']) => {
    const firstCategory = categories && categories.length > 0 ? categories[0] : undefined
    return typeof firstCategory === 'string'
      ? firstCategory
      : firstCategory
        ? locale === 'en' && firstCategory.nameEn
          ? firstCategory.nameEn
          : firstCategory.name
        : null
  }

  return (
    <>
      <div>
        <div className="space-y-2 border-b border-[#e2e8f0] pb-6 sm:pb-7 dark:border-[#1c2a3a]">
          <h1 className="font-serif text-[22px] leading-[1.3] font-bold tracking-[-0.015em] text-[#0f2942] sm:text-[32px] dark:text-[#f8fafc]">
            {title}
          </h1>
          <p className="text-sm leading-6 text-[#64748b] sm:text-base dark:text-[#94a3b8]">
            {locale === 'en'
              ? 'In-depth legal perspectives, judgment analyses, and corporate regulatory updates.'
              : siteMetadata.description}
          </p>
        </div>

        {displayPosts.length === 0 ? (
          <div className="border-b border-[#e2e8f0] py-12 text-center text-[#64748b] dark:border-[#1c2a3a] dark:text-[#94a3b8]">
            <div className="mx-auto max-w-md rounded-2xl border border-dashed border-[#e2e8f0] p-8 dark:border-[#1c2a3a]">
              <p className="text-sm font-medium">
                {locale === 'en'
                  ? 'No articles found in this category.'
                  : 'Chưa có bài viết nào trong mục này.'}
              </p>
              <p className="mt-1 text-xs text-[#94a3b8] dark:text-[#64748b]">
                {locale === 'en'
                  ? 'New articles will be updated soon.'
                  : 'Các bài viết mới sẽ sớm được cập nhật.'}
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Bài viết mới nhất nổi bật phóng to (chỉ ở Trang 1, đồng bộ với Trang chủ) */}
            {featuredPost && (
              <article className="border-b border-[#e2e8f0] pt-6 pb-7 sm:pt-7 sm:pb-8 dark:border-[#1c2a3a]">
                <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.06em] text-[#85631e] uppercase dark:text-[#f4d48b]">
                  {getCategoryLabel(featuredPost.categories) && (
                    <>
                      <span>{getCategoryLabel(featuredPost.categories)}</span>
                      <span className="font-normal text-[#94a3b8] dark:text-[#64748b]">•</span>
                    </>
                  )}
                  <time
                    dateTime={featuredPost.date}
                    className="font-medium tracking-[0.01em] text-[#64748b] normal-case dark:text-[#94a3b8]"
                  >
                    {formatDate(featuredPost.date, dateLocale)}
                  </time>
                </div>

                <h2 className="mb-3.5 font-serif text-[20px] leading-[1.32] font-bold tracking-[-0.015em] text-[#0f2942] sm:mb-4 sm:text-[28px] sm:leading-[1.3] dark:text-[#f8fafc]">
                  <Link
                    href={`/${featuredPost.path.replace(/^\/+|\/+$/g, '')}/`}
                    className="transition-colors hover:text-[#85631e] dark:hover:text-[#f4d48b]"
                  >
                    {featuredPost.title}
                  </Link>
                </h2>

                <div className="grid grid-cols-1 items-start gap-3.5 md:grid-cols-[420px_1fr] md:gap-7">
                  <Link
                    href={`/${featuredPost.path.replace(/^\/+|\/+$/g, '')}/`}
                    aria-label={featuredPost.title}
                    className="group relative block aspect-video w-full overflow-hidden rounded-xl border border-[#e2e8f0] bg-[#eef2f6] dark:border-[#1c2a3a] dark:bg-[#0f2942]"
                  >
                    {featuredPost.coverImage ? (
                      <Image
                        src={featuredPost.coverImage}
                        alt={featuredPost.title}
                        fill
                        priority
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        sizes="(max-width: 768px) 100vw, 420px"
                      />
                    ) : (
                      <ArticleCoverFallback variant="featured" />
                    )}
                  </Link>

                  <div className="min-w-0">
                    {featuredPost.summary && (
                      <p className="mb-3 text-[13.5px] leading-[1.65] text-[#475569] sm:text-[15px] dark:text-[#cbd5e1]">
                        {featuredPost.summary}
                      </p>
                    )}
                    <div className="text-[13px] font-medium text-[#64748b] dark:text-[#94a3b8]">
                      {featuredPost.authorName ? `${featuredPost.authorName} · ` : ''}
                      {featuredPost.readingMinutes || 1} {t('home.minRead')}
                    </div>
                  </div>
                </div>
              </article>
            )}

            {listPosts.length > 0 && (
              <ul className="list-none">
                {listPosts.map((post) => {
                  const {
                    path,
                    date,
                    title: postTitle,
                    summary,
                    categories,
                    coverImage,
                    authorName,
                    readingMinutes,
                  } = post
                  const metaItems: string[] = []
                  if (authorName) metaItems.push(authorName)
                  if (readingMinutes) metaItems.push(`${readingMinutes} ${t('home.minRead')}`)
                  const categoryLabel = getCategoryLabel(categories)

                  return (
                    <li
                      key={path}
                      className="border-b border-[#e2e8f0] py-[22px] sm:py-6 dark:border-[#1c2a3a]"
                    >
                      <article>
                        <div className="mb-1.5 flex flex-wrap items-center gap-[5px] text-[10px] font-bold tracking-[0.06em] text-[#85631e] uppercase sm:gap-2 sm:text-[11px] dark:text-[#f4d48b]">
                          {categoryLabel && (
                            <>
                              <span>{categoryLabel}</span>
                              <span className="font-normal text-[#94a3b8] dark:text-[#64748b]">
                                •
                              </span>
                            </>
                          )}
                          <time
                            dateTime={date}
                            className="font-medium tracking-[0.01em] text-[#64748b] normal-case dark:text-[#94a3b8]"
                          >
                            {formatDate(date, dateLocale)}
                          </time>
                        </div>

                        <h2 className="mb-3 font-serif text-[15.5px] leading-[1.35] font-bold tracking-[-0.01em] text-[#0f2942] sm:text-[18.5px] dark:text-[#f8fafc]">
                          <Link
                            href={`/${path.replace(/^\/+|\/+$/g, '')}/`}
                            className="transition-colors hover:text-[#85631e] dark:hover:text-[#f4d48b]"
                          >
                            {postTitle}
                          </Link>
                        </h2>

                        <div className="flex items-start gap-3.5 sm:gap-5">
                          <Link
                            href={`/${path.replace(/^\/+|\/+$/g, '')}/`}
                            aria-label={postTitle}
                            className="group relative block aspect-[16/10] w-[108px] shrink-0 overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-[#eef2f6] sm:w-[176px] sm:rounded-[10px] dark:border-[#1c2a3a] dark:bg-[#0f2942]"
                          >
                            {coverImage ? (
                              <Image
                                src={coverImage}
                                alt={postTitle}
                                fill
                                className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                                sizes="(max-width: 640px) 108px, 176px"
                              />
                            ) : (
                              <ArticleCoverFallback variant="thumb" />
                            )}
                          </Link>

                          <div className="min-w-0 flex-1">
                            {summary && (
                              <p className="line-clamp-3 text-[13px] leading-[1.55] text-[#475569] sm:text-[14px] sm:leading-[1.6] dark:text-[#cbd5e1]">
                                {summary}
                              </p>
                            )}
                            {metaItems.length > 0 && (
                              <div className="mt-2 text-[12px] font-medium text-[#64748b] sm:text-[13px] dark:text-[#94a3b8]">
                                {metaItems.join(' · ')}
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    </li>
                  )
                })}
              </ul>
            )}
          </>
        )}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} />
      )}
    </>
  )
}
