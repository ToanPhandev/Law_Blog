'use client'

import { ReactNode, useEffect, useMemo } from 'react'
import Link from '@/components/Link'
import Image from '@/components/Image'
import ScrollTopAndComment from '@/components/ScrollTopAndComment'
import { BookOpen, ExternalLink } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageContext'
import { estimateReadingMinutes } from '@/lib/utils'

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

function normalizeArticleHtml(html: string): string {
  if (!html) return ''

  let normalized = html
  if (normalized.includes('<table')) {
    normalized = normalized.replace(
      /<div[^>]*class=["'][^"']*tableWrapper[^"']*["'][^>]*>[\s\S]*?<\/table>\s*<\/div>|<table\b[\s\S]*?<\/table>/gi,
      (match) => (/^<div/i.test(match) ? match : `<div class="tableWrapper">${match}</div>`)
    )
  }

  if (normalized.includes('<img')) {
    normalized = normalized.replace(
      /<img\b([^>]*?)(\/?)>/gi,
      (_full, attrs: string, selfClose: string) => {
        let nextAttrs = attrs
        if (!/\bloading\s*=/i.test(nextAttrs)) {
          nextAttrs += ' loading="lazy"'
        }
        if (!/\bdecoding\s*=/i.test(nextAttrs)) {
          nextAttrs += ' decoding="async"'
        }
        return `<img${nextAttrs}${selfClose}>`
      }
    )
  }

  return normalized
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'LS'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export default function PostLayout({ content, authorDetails, next, prev, children }: LayoutProps) {
  const { t, locale } = useLanguage()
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
  const readingMinutes = useMemo(
    () => estimateReadingMinutes(currentHtmlContent),
    [currentHtmlContent]
  )
  const normalizedHtmlContent = useMemo(
    () => normalizeArticleHtml(currentHtmlContent),
    [currentHtmlContent]
  )

  const primaryAuthor = authorDetails[0] || { name: t('post.publishedBy') }
  const dateLocale = locale === 'en' ? 'en-US' : 'vi-VN'
  const formattedDate = new Date(date).toLocaleDateString(dateLocale, postDateTemplate)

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
    <>
      <ScrollTopAndComment />
      <article className="mx-auto w-full max-w-[760px] min-w-0 pb-10 sm:pb-14">
        {/* Phần đầu bài viết căn giữa trục đọc */}
        <header>
          {/* Dòng trên cùng: Chuyên mục */}
          {categories && categories.length > 0 && (
            <div className="mb-3.5 flex flex-wrap items-center gap-2">
              {categories.map((cat, idx) => {
                const isObj = typeof cat === 'object'
                const label = isObj ? (locale === 'en' && cat.nameEn ? cat.nameEn : cat.name) : cat
                const href = isObj && cat.slug ? `/categories/${cat.slug}` : null
                const key = isObj ? cat.id || cat.slug || idx : cat

                return href ? (
                  <Link
                    key={key}
                    href={href}
                    className="text-xs font-bold tracking-[0.06em] text-[#85631e] uppercase transition-colors hover:underline dark:text-[#f4d48b]"
                  >
                    {label}
                  </Link>
                ) : (
                  <span
                    key={key}
                    className="text-xs font-bold tracking-[0.06em] text-[#85631e] uppercase dark:text-[#f4d48b]"
                  >
                    {label}
                  </span>
                )
              })}
            </div>
          )}

          {locale === 'en' && !hasEnglishVersion && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
              ℹ️ {t('post.notTranslatedNotice')}
            </div>
          )}

          {/* Tiêu đề bài viết */}
          <h1 className="mb-4 font-serif text-[22px] leading-[1.34] font-bold tracking-[-0.02em] text-[#0f2942] sm:mb-5 sm:text-[32px] sm:leading-[1.32] dark:text-[#f8fafc]">
            {currentTitle}
          </h1>

          {/* Thanh Tác giả & Metadata gộp làm 1 khối */}
          <div className="mb-5 flex items-center gap-3 border-y border-[#e2e8f0] py-3 sm:mb-6 sm:py-3.5 dark:border-[#1c2a3a]">
            {primaryAuthor.avatar ? (
              <Image
                src={primaryAuthor.avatar}
                width={40}
                height={40}
                alt={primaryAuthor.name}
                className="h-10 w-10 shrink-0 rounded-full border border-[#c29b38]/35 object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#c29b38]/35 bg-[#f0f5fa] font-serif text-sm font-bold text-[#0f2942] dark:border-[#c29b38]/42 dark:bg-[#0f1a26] dark:text-[#c29b38]">
                {getInitials(primaryAuthor.name)}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="truncate text-[14.5px] leading-snug font-semibold text-[#0f2942] dark:text-[#f8fafc]">
                {primaryAuthor.name}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px] text-[#64748b] sm:text-[13px] dark:text-[#94a3b8]">
                <time dateTime={date}>{formattedDate}</time>
                <span className="text-[#94a3b8] dark:text-[#64748b]">•</span>
                <span>
                  {readingMinutes} {t('home.minRead')}
                </span>
                {typeof viewCount === 'number' && (
                  <>
                    <span className="text-[#94a3b8] dark:text-[#64748b]">•</span>
                    <span>
                      {viewCount} {t('post.views')}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Ảnh bìa bài viết nếu có */}
        {coverImage && (
          <div className="relative mb-6 aspect-video w-full overflow-hidden rounded-[10px] border border-[#e2e8f0] bg-[#eef2f6] sm:mb-7 sm:rounded-xl dark:border-[#1c2a3a] dark:bg-[#0f2942]">
            <Image
              src={coverImage}
              alt={currentTitle}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 760px"
            />
          </div>
        )}

        {/* Nội dung bài viết */}
        <div className="prose dark:prose-invert w-full max-w-none min-w-0 overflow-x-hidden text-[15.5px] leading-[1.75] break-words sm:text-[17.5px] sm:leading-[1.8]">
          {normalizedHtmlContent ? (
            <div
              className="w-full max-w-full min-w-0"
              dangerouslySetInnerHTML={{ __html: normalizedHtmlContent }}
            />
          ) : (
            children
          )}
        </div>

        {/* Khối Văn bản pháp luật trích dẫn (Nếu có) */}
        {legalDocs && legalDocs.length > 0 && (
          <div className="mt-8 rounded-xl border border-[#e2e8f0] bg-white p-4 sm:p-5 dark:border-[#1c2a3a] dark:bg-[#0f1a26]">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f2942] dark:text-[#f8fafc]">
              <BookOpen className="h-4 w-4 text-[#c29b38]" />
              <span>{t('post.legalDocs')}</span>
            </h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {legalDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2.5 dark:border-[#1c2a3a] dark:bg-[#080e15]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[13px] leading-[1.35] font-semibold text-[#0f2942] dark:text-[#f8fafc]">
                      {doc.title}
                    </p>
                    {doc.documentNo && (
                      <span className="mt-0.5 block text-[11.5px] text-[#64748b] dark:text-[#94a3b8]">
                        {locale === 'en' ? 'No.: ' : 'Số: '}
                        {doc.documentNo}
                      </span>
                    )}
                  </div>
                  {doc.pdfUrl && (
                    <a
                      href={doc.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#c29b38]/35 px-2 py-1 text-[11px] font-bold text-[#85631e] transition-colors hover:bg-[#c29b38]/10 dark:text-[#f4d48b]"
                    >
                      <span>PDF</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-[#e2e8f0] pt-5 dark:border-[#1c2a3a]">
            {tags.map((tag) => (
              <Link
                key={tag}
                href={`/tags/${encodeURIComponent(tag)}`}
                className="rounded-full border border-[#e2e8f0] px-2.5 py-1 text-xs font-medium text-[#64748b] transition-colors hover:border-[#c29b38] hover:text-[#0f2942] dark:border-[#1c2a3a] dark:text-[#94a3b8] dark:hover:text-[#f8fafc]"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {/* Điều hướng Bài trước / Bài kế tiếp */}
        {(next || prev) && (
          <nav
            aria-label={locale === 'en' ? 'Article navigation' : 'Điều hướng bài viết'}
            className="mt-6 grid grid-cols-1 gap-4 border-y border-[#e2e8f0] py-5 sm:grid-cols-2 sm:gap-5 dark:border-[#1c2a3a]"
          >
            <div className="min-w-0">
              {prev && prev.path && (
                <>
                  <div className="mb-1 text-[11px] font-bold tracking-[0.06em] text-[#64748b] uppercase dark:text-[#94a3b8]">
                    {t('post.previousArticle')}
                  </div>
                  <Link
                    href={`/${prev.path.replace(/^\/+|\/+$/g, '')}/`}
                    className="block font-serif text-[15px] leading-[1.4] font-semibold text-[#0f2942] transition-colors hover:text-[#85631e] dark:text-[#f8fafc] dark:hover:text-[#f4d48b]"
                  >
                    {locale === 'en' && prev.titleEn ? prev.titleEn : prev.title}
                  </Link>
                </>
              )}
            </div>

            <div className="min-w-0 sm:text-right">
              {next && next.path && (
                <>
                  <div className="mb-1 text-[11px] font-bold tracking-[0.06em] text-[#64748b] uppercase dark:text-[#94a3b8]">
                    {t('post.nextArticle')}
                  </div>
                  <Link
                    href={`/${next.path.replace(/^\/+|\/+$/g, '')}/`}
                    className="block font-serif text-[15px] leading-[1.4] font-semibold text-[#0f2942] transition-colors hover:text-[#85631e] dark:text-[#f8fafc] dark:hover:text-[#f4d48b]"
                  >
                    {locale === 'en' && next.titleEn ? next.titleEn : next.title}
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}

        <div className="pt-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f2942] transition-colors hover:text-[#85631e] dark:text-[#f4d48b] dark:hover:text-[#fde68a]"
            aria-label={t('post.backToBlog')}
          >
            {t('post.backToBlog')}
          </Link>
        </div>
      </article>
    </>
  )
}
