'use client'

import Link from '@/components/Link'
import Image from '@/components/Image'
import CategoryBar, { type CategoryBarItem } from '@/components/CategoryBar'
import ArticleCoverFallback from '@/components/ArticleCoverFallback'
import Pagination from '@/components/Pagination'
import siteMetadata from '@/data/siteMetadata'
import { formatDate } from 'pliny/utils/formatDate'
import NewsletterForm from 'pliny/ui/NewsletterForm'
import { useLanguage } from '@/lib/i18n/LanguageContext'

interface PostCategory {
  id?: string
  name: string
  nameEn?: string | null
  slug?: string
}

interface PostItem {
  slug: string
  date: string
  title: string
  titleEn?: string | null
  summary?: string
  summaryEn?: string | null
  tags?: string[]
  coverImage?: string | null
  categories?: (string | PostCategory)[]
  authorName?: string
  readingMinutes?: number
  readingMinutesEn?: number
}

function resolveLocalizedPost(post: PostItem, locale: string) {
  const useEn = locale === 'en' && Boolean(post.titleEn)
  return {
    title: useEn && post.titleEn ? post.titleEn : post.title,
    summary: useEn && post.summaryEn ? post.summaryEn : post.summary,
    readingMinutes:
      useEn && post.readingMinutesEn ? post.readingMinutesEn : post.readingMinutes || 1,
  }
}

interface PaginationProps {
  totalPages: number
  currentPage: number
}

interface HomeProps {
  posts: PostItem[]
  pagination?: PaginationProps
  categories?: CategoryBarItem[]
  activeCategory?: string | null
}

function getPrimaryCategoryLabel(
  categories: (string | PostCategory)[] | undefined,
  locale: string
): string | null {
  if (!categories || categories.length === 0) return null
  const first = categories[0]
  if (typeof first === 'string') return first
  return locale === 'en' && first.nameEn ? first.nameEn : first.name
}

export default function Home({
  posts,
  pagination,
  categories = [],
  activeCategory = null,
}: HomeProps) {
  const { t, locale } = useLanguage()
  const dateLocale = locale === 'en' ? 'en-US' : 'vi-VN'

  const isFirstPage = !pagination || pagination.currentPage === 1
  const featuredPost = isFirstPage && posts.length > 0 ? posts[0] : null
  const listPosts = featuredPost ? posts.slice(1) : posts

  return (
    <>
      <CategoryBar categories={categories} activeCategory={activeCategory} />

      {!posts.length ? (
        <div className="border-b border-[#e2e8f0] py-12 text-center text-sm text-[#64748b] dark:border-[#1c2a3a] dark:text-[#94a3b8]">
          {t('home.noArticlesFound')}
        </div>
      ) : (
        <>
          {/* Bài viết mới nhất nổi bật (chỉ ở Trang 1) */}
          {featuredPost &&
            (() => {
              const localizedFeatured = resolveLocalizedPost(featuredPost, locale)
              return (
                <article className="border-b border-[#e2e8f0] pb-7 sm:pb-8 dark:border-[#1c2a3a]">
                  <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.06em] text-[#85631e] uppercase dark:text-[#f4d48b]">
                    {getPrimaryCategoryLabel(featuredPost.categories, locale) && (
                      <>
                        <span>{getPrimaryCategoryLabel(featuredPost.categories, locale)}</span>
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

                  <h1 className="mb-3.5 font-serif text-[20px] leading-[1.32] font-bold tracking-[-0.015em] text-[#0f2942] sm:mb-4 sm:text-[28px] sm:leading-[1.3] dark:text-[#f8fafc]">
                    <Link
                      href={`/blog/${featuredPost.slug}/`}
                      className="transition-colors hover:text-[#85631e] dark:hover:text-[#f4d48b]"
                    >
                      {localizedFeatured.title}
                    </Link>
                  </h1>

                  <div className="grid grid-cols-1 items-start gap-3.5 md:grid-cols-[420px_1fr] md:gap-7">
                    <Link
                      href={`/blog/${featuredPost.slug}/`}
                      aria-label={localizedFeatured.title}
                      className="group relative block aspect-video w-full overflow-hidden rounded-xl border border-[#e2e8f0] bg-[#eef2f6] dark:border-[#1c2a3a] dark:bg-[#0f2942]"
                    >
                      {featuredPost.coverImage ? (
                        <Image
                          src={featuredPost.coverImage}
                          alt={localizedFeatured.title}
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
                      {localizedFeatured.summary && (
                        <p className="mb-3 text-[13.5px] leading-[1.65] text-[#475569] sm:text-[15px] dark:text-[#cbd5e1]">
                          {localizedFeatured.summary}
                        </p>
                      )}
                      <div className="text-[13px] font-medium text-[#64748b] dark:text-[#94a3b8]">
                        {featuredPost.authorName ? `${featuredPost.authorName} · ` : ''}
                        {localizedFeatured.readingMinutes} {t('home.minRead')}
                      </div>
                    </div>
                  </div>
                </article>
              )
            })()}

          {/* Danh sách bài viết phẳng */}
          {listPosts.length > 0 && (
            <ul className="list-none">
              {listPosts.map((post) => {
                const categoryLabel = getPrimaryCategoryLabel(post.categories, locale)
                const localized = resolveLocalizedPost(post, locale)
                return (
                  <li
                    key={post.slug}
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
                          dateTime={post.date}
                          className="font-medium tracking-[0.01em] text-[#64748b] normal-case dark:text-[#94a3b8]"
                        >
                          {formatDate(post.date, dateLocale)}
                        </time>
                      </div>

                      <h2 className="mb-3 font-serif text-[15.5px] leading-[1.35] font-bold tracking-[-0.01em] text-[#0f2942] sm:text-[18.5px] dark:text-[#f8fafc]">
                        <Link
                          href={`/blog/${post.slug}/`}
                          className="transition-colors hover:text-[#85631e] dark:hover:text-[#f4d48b]"
                        >
                          {localized.title}
                        </Link>
                      </h2>

                      <div className="flex items-start gap-3.5 sm:gap-5">
                        <Link
                          href={`/blog/${post.slug}/`}
                          aria-label={localized.title}
                          className="group relative block aspect-[16/10] w-[108px] shrink-0 overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-[#eef2f6] sm:w-[176px] sm:rounded-[10px] dark:border-[#1c2a3a] dark:bg-[#0f2942]"
                        >
                          {post.coverImage ? (
                            <Image
                              src={post.coverImage}
                              alt={localized.title}
                              fill
                              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                              sizes="(max-width: 640px) 108px, 176px"
                            />
                          ) : (
                            <ArticleCoverFallback variant="thumb" />
                          )}
                        </Link>

                        <div className="min-w-0 flex-1">
                          {localized.summary && (
                            <p className="mb-2 line-clamp-3 text-[13px] leading-[1.55] text-[#475569] sm:text-[14px] sm:leading-[1.6] dark:text-[#cbd5e1]">
                              {localized.summary}
                            </p>
                          )}
                          <div className="text-[12px] font-medium text-[#64748b] sm:text-[13px] dark:text-[#94a3b8]">
                            {post.authorName ? `${post.authorName} · ` : ''}
                            {localized.readingMinutes} {t('home.minRead')}
                          </div>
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

      {pagination && pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          categorySlug={activeCategory}
        />
      )}

      {siteMetadata.newsletter?.provider && (
        <div className="flex items-center justify-center pt-4">
          <NewsletterForm />
        </div>
      )}
    </>
  )
}
