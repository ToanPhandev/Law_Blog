'use client'

import Link from '@/components/Link'
import Tag from '@/components/Tag'
import CategoryBadge from '@/components/CategoryBadge'
import Image from '@/components/Image'
import siteMetadata from '@/data/siteMetadata'
import { formatDate } from 'pliny/utils/formatDate'
import NewsletterForm from 'pliny/ui/NewsletterForm'
import Pagination from '@/components/Pagination'
import { useLanguage } from '@/lib/i18n/LanguageContext'

interface PostItem {
  slug: string
  date: string
  title: string
  summary?: string
  tags?: string[]
  coverImage?: string | null
  categories?: (string | { id?: string; name: string; nameEn?: string | null; slug?: string })[]
}

interface PaginationProps {
  totalPages: number
  currentPage: number
}

interface HomeProps {
  posts: PostItem[]
  pagination?: PaginationProps
}

export default function Home({ posts, pagination }: HomeProps) {
  const { t, locale } = useLanguage()

  return (
    <>
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        <div className="space-y-2 pt-6 pb-8 md:space-y-5">
          <h1 className="font-serif text-3xl leading-9 font-bold tracking-tight text-[#0F2942] sm:text-4xl sm:leading-10 md:text-5xl md:leading-14 dark:text-gray-100">
            {t('home.latestArticles')}
          </h1>
          <p className="text-lg leading-7 text-gray-600 dark:text-gray-300">
            {locale === 'en'
              ? 'In-depth legal perspectives, judgment analyses, and corporate regulatory updates.'
              : siteMetadata.description}
          </p>
        </div>
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {!posts.length && (
            <li className="py-8 text-center text-gray-500 dark:text-gray-400">
              {t('home.noArticlesFound')}
            </li>
          )}
          {posts.map((post) => {
            const { slug, date, title, summary, tags, categories, coverImage } = post
            return (
              <li key={slug} className="py-10">
                <article className="group">
                  <div className="flex flex-col gap-6 md:flex-row md:items-start">
                    {/* Ảnh bìa bài viết nếu có */}
                    {coverImage && (
                      <Link
                        href={`/blog/${slug}`}
                        className="relative block aspect-video w-full shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-100 shadow-xs transition-all duration-150 select-none active:scale-[0.985] md:w-56 lg:w-64 dark:border-gray-800 dark:bg-gray-800"
                        aria-label={`Xem bài viết: ${title}`}
                      >
                        <Image
                          src={coverImage}
                          alt={title}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 224px, 256px"
                        />
                      </Link>
                    )}

                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-gray-500 dark:text-gray-400">
                        <time dateTime={date}>
                          {formatDate(date, locale === 'en' ? 'en-US' : 'vi-VN')}
                        </time>
                        {categories && categories.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {categories.map((cat, idx) => (
                              <CategoryBadge
                                key={typeof cat === 'object' ? cat.id || cat.slug || idx : cat}
                                category={cat}
                              />
                            ))}
                          </div>
                        )}
                      </div>

                      <h2 className="font-serif text-2xl font-bold tracking-tight">
                        <Link
                          href={`/blog/${slug}`}
                          className="inline-block text-[#0F2942] transition-all duration-150 select-none hover:text-[#B45309] hover:underline active:scale-[0.99] dark:text-slate-100 dark:hover:text-[#F4D48B]"
                        >
                          {title}
                        </Link>
                      </h2>

                      {summary && (
                        <div className="prose line-clamp-3 max-w-none text-gray-500 dark:text-gray-400">
                          {summary}
                        </div>
                      )}

                      {/* Hashtags từ khóa */}
                      {tags && tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="mr-1 text-xs font-medium text-gray-400 dark:text-gray-500">
                            {locale === 'en' ? 'Keywords:' : 'Từ khóa:'}
                          </span>
                          {tags.map((tag) => (
                            <Tag key={tag} text={tag} />
                          ))}
                        </div>
                      )}

                      <div className="pt-2 text-base leading-6 font-medium">
                        <Link
                          href={`/blog/${slug}`}
                          className="btn-primary inline-flex items-center transition-all duration-150 select-none active:scale-95"
                          aria-label={`${t('home.readMore')}: "${title}"`}
                        >
                          {t('home.readMore')} &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      </div>
      {pagination && pagination.totalPages > 1 && (
        <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} />
      )}
      {siteMetadata.newsletter?.provider && (
        <div className="flex items-center justify-center pt-4">
          <NewsletterForm />
        </div>
      )}
    </>
  )
}
