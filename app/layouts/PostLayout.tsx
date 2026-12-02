'use client'

import { ReactNode, useEffect } from 'react'
import Link from '@/components/Link'
import PageTitle from '@/components/PageTitle'
import SectionContainer from '@/components/SectionContainer'
import Image from '@/components/Image'
import Tag from '@/components/Tag'
import CategoryBadge from '@/components/CategoryBadge'
import siteMetadata from '@/data/siteMetadata'
import ScrollTopAndComment from '@/components/ScrollTopAndComment'
import { Eye, BookOpen, ExternalLink, Calendar, User, Globe } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageContext'

const postDateTemplate: Intl.DateTimeFormatOptions = {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
}

export interface PostDetailContent {
  slug: string
  date: string
  title: string
  titleEn?: string | null
  content?: string
  contentEn?: string | null
  tags?: string[]
  coverImage?: string | null
  categories?: (string | { id?: string; name: string; nameEn?: string | null; slug?: string })[]
  viewCount?: number
  hasEnglishVersion?: boolean
  isEnglishMode?: boolean
  legalDocs?: {
    id: string
    title: string
    slug: string
    documentNo?: string | null
    issuingBody?: string | null
    pdfUrl?: string | null
  }[]
}

interface LayoutProps {
  content: PostDetailContent
  authorDetails: {
    name: string
    avatar?: string | null
    bio?: string | null
    linkedIn?: string | null
  }[]
  next?: { path: string; title: string; titleEn?: string | null }
  prev?: { path: string; title: string; titleEn?: string | null }
  children?: ReactNode
}

function wrapTablesForScroll(html: string): string {
  if (!html || !html.includes('<table') || html.includes('tableWrapper')) {
    return html
  }
  return html.replace(/<table\b[\s\S]*?<\/table>/gi, '<div class="tableWrapper">$&</div>')
}

export default function PostLayout({ content, authorDetails, next, prev, children }: LayoutProps) {
  const { t, locale, setLocale } = useLanguage()
  const {
    slug,
    date,
    title,
    titleEn,
    content: defaultContent,
    contentEn,
    tags,
    coverImage,
    viewCount,
    legalDocs,
    categories,
    hasEnglishVersion,
  } = content

  // Hiển thị tiêu đề và nội dung tức thì theo locale của client
  const isEnglish = locale === 'en' && Boolean(hasEnglishVersion)
  const currentTitle = isEnglish && titleEn ? titleEn : title
  const currentHtmlContent = isEnglish && contentEn ? contentEn : defaultContent || ''

  useEffect(() => {
    if (!slug) return
    const storageKey = `viewed_post:${slug}`
    try {
      if (typeof window !== 'undefined' && window.sessionStorage.getItem(storageKey)) {
        return
      }
      window.sessionStorage.setItem(storageKey, '1')
    } catch {
      // Bỏ qua nếu trình duyệt hạn chế sessionStorage
    }

    fetch('/api/posts/view/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug }),
      keepalive: true,
    }).catch(() => {})
  }, [slug])

  return (
    <SectionContainer>
      <ScrollTopAndComment />
      <article>
        <div className="xl:divide-y xl:divide-gray-200 xl:dark:divide-gray-700">
          <header className="pt-6 xl:pb-6">
            <div className="space-y-3 text-center">
              {/* Chuyên mục bài viết */}
              {categories && categories.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2">
                  {categories.map((cat, idx) => (
                    <CategoryBadge
                      key={typeof cat === 'object' ? cat.id || cat.slug || idx : cat}
                      category={cat}
                    />
                  ))}
                </div>
              )}
              <dl className="space-y-10">
                <div>
                  <dt className="sr-only">Published on</dt>
                  <dd className="flex items-center justify-center gap-4 text-sm font-medium text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      <time dateTime={date}>
                        {new Date(date).toLocaleDateString(
                          locale === 'en' ? 'en-US' : 'vi-VN',
                          postDateTemplate
                        )}
                      </time>
                    </span>
                    {typeof viewCount === 'number' && (
                      <span className="flex items-center gap-1.5 text-gray-500">
                        <Eye className="h-4 w-4" />
                        {viewCount} {t('post.views')}
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
              <div>
                <PageTitle>{currentTitle}</PageTitle>
              </div>

              {/* Nút chuyển đổi nhanh ngôn ngữ bài đọc hoặc thông báo bản dịch */}
              {hasEnglishVersion && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setLocale(locale === 'en' ? 'vi' : 'en')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#c29b38]/40 bg-[#c29b38]/10 px-3.5 py-1 text-xs font-semibold text-[#85631e] transition-colors hover:bg-[#c29b38]/20 dark:text-[#f4d48b]"
                  >
                    <Globe className="h-3.5 w-3.5 text-[#c29b38]" />
                    <span>
                      {locale === 'en' ? t('post.readInVietnamese') : t('post.readInEnglish')}
                    </span>
                  </button>
                </div>
              )}

              {locale === 'en' && !hasEnglishVersion && (
                <div className="mx-auto my-3 max-w-xl rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-center text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                  ℹ️ {t('post.notTranslatedNotice')}
                </div>
              )}
            </div>
          </header>

          <div className="grid-rows-[auto_1fr] divide-y divide-gray-200 pb-8 xl:grid xl:grid-cols-4 xl:gap-x-6 xl:divide-y-0 dark:divide-gray-700">
            {/* Sidebar tác giả */}
            <dl className="pt-6 pb-10 xl:border-b xl:border-gray-200 xl:pt-11 xl:dark:border-gray-700">
              <dt className="sr-only">{t('post.publishedBy')}</dt>
              <dd>
                <ul className="flex flex-wrap justify-center gap-4 sm:space-x-12 xl:block xl:space-y-8 xl:space-x-0">
                  {authorDetails.map((author) => (
                    <li className="flex items-center space-x-3" key={author.name}>
                      {author.avatar ? (
                        <Image
                          src={author.avatar}
                          width={44}
                          height={44}
                          alt="avatar"
                          className="h-11 w-11 rounded-full border border-gray-200 object-cover dark:border-gray-700"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-blue-50 text-[#1E3A8A] dark:border-gray-700 dark:bg-blue-900/40 dark:text-blue-400">
                          <User className="h-5 w-5" />
                        </div>
                      )}
                      <dl className="text-sm font-medium">
                        <dt className="sr-only">Họ tên</dt>
                        <dd className="font-semibold text-gray-900 dark:text-gray-100">
                          {author.name}
                        </dd>
                        {author.bio && (
                          <dd className="mt-0.5 line-clamp-2 text-xs text-gray-500 dark:text-gray-400">
                            {author.bio}
                          </dd>
                        )}
                      </dl>
                    </li>
                  ))}
                </ul>
              </dd>
            </dl>

            {/* Nội dung bài viết */}
            <div className="max-w-full min-w-0 divide-y divide-gray-200 xl:col-span-3 xl:row-span-2 xl:pb-0 dark:divide-gray-700">
              {/* Ảnh bìa bài viết nếu có */}
              {coverImage && (
                <div className="pt-6">
                  <div className="relative h-64 w-full overflow-hidden rounded-xl shadow-md sm:h-96">
                    <img src={coverImage} alt={title} className="h-full w-full object-cover" />
                  </div>
                </div>
              )}

              {/* Vùng render HTML chuẩn TipTap */}
              <div className="prose dark:prose-invert max-w-full min-w-0 pt-8 pb-8 break-words">
                {currentHtmlContent ? (
                  <div
                    dangerouslySetInnerHTML={{ __html: wrapTablesForScroll(currentHtmlContent) }}
                  />
                ) : (
                  children
                )}
              </div>

              {/* Khối Văn bản pháp luật trích dẫn (Nếu có) */}
              {legalDocs && legalDocs.length > 0 && (
                <div className="my-4 space-y-3 rounded-xl border border-blue-100 bg-blue-50/50 p-5 py-6 dark:border-slate-700 dark:bg-slate-800/40">
                  <h3 className="flex items-center gap-2 text-base font-bold text-gray-900 dark:text-gray-100">
                    <BookOpen className="h-5 w-5 text-[#1E3A8A] dark:text-blue-400" />
                    Văn bản pháp luật liên quan
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {legalDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div>
                          <p className="line-clamp-2 text-sm font-semibold text-gray-900 dark:text-slate-100">
                            {doc.title}
                          </p>
                          {doc.documentNo && (
                            <span className="mt-1 block text-xs text-gray-500 dark:text-slate-400">
                              Số: {doc.documentNo}
                            </span>
                          )}
                        </div>
                        {doc.pdfUrl && (
                          <a
                            href={doc.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2.5 inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900/60"
                          >
                            Tải file toàn văn (PDF) <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer điều hướng */}
            <footer>
              <div className="divide-gray-200 text-sm leading-5 font-medium xl:col-start-1 xl:row-start-2 xl:divide-y dark:divide-gray-700">
                {tags && tags.length > 0 && (
                  <div className="py-4 xl:py-8">
                    <h2 className="text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-slate-300">
                      {t('home.tagCounts')}
                    </h2>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {tags.map((tag) => (
                        <Tag key={tag} text={tag} />
                      ))}
                    </div>
                  </div>
                )}
                {(next || prev) && (
                  <div className="flex justify-between py-4 xl:block xl:space-y-8 xl:py-8">
                    {prev && prev.path && (
                      <div>
                        <h2 className="text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-slate-300">
                          {t('post.previousArticle')}
                        </h2>
                        <div className="mt-1">
                          <Link
                            href={`/${prev.path}`}
                            className="inline-block font-serif font-semibold text-[#0F2942] transition-all duration-150 select-none hover:text-[#B45309] hover:underline active:scale-[0.985] dark:text-[#F4D48B] dark:hover:text-[#FDE68A]"
                          >
                            {locale === 'en' && prev.titleEn ? prev.titleEn : prev.title}
                          </Link>
                        </div>
                      </div>
                    )}
                    {next && next.path && (
                      <div>
                        <h2 className="text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-slate-300">
                          {t('post.nextArticle')}
                        </h2>
                        <div className="mt-1">
                          <Link
                            href={`/${next.path}`}
                            className="inline-block font-serif font-semibold text-[#0F2942] transition-all duration-150 select-none hover:text-[#B45309] hover:underline active:scale-[0.985] dark:text-[#F4D48B] dark:hover:text-[#FDE68A]"
                          >
                            {locale === 'en' && next.titleEn ? next.titleEn : next.title}
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="pt-4 xl:pt-8">
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0F2942] transition-all duration-150 select-none hover:text-[#B45309] hover:underline active:scale-95 dark:text-[#F4D48B] dark:hover:text-[#FDE68A]"
                  aria-label={t('post.backToBlog')}
                >
                  {t('post.backToBlog')}
                </Link>
              </div>
            </footer>
          </div>
        </div>
      </article>
    </SectionContainer>
  )
}
