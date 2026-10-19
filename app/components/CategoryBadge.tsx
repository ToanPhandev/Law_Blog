'use client'

import React from 'react'
import Link from './Link'
import { generateSlug } from '@/lib/slug'
import { useLanguage } from '@/lib/i18n/LanguageContext'

export interface CategoryInfo {
  id?: string
  name: string
  nameEn?: string | null
  slug?: string
}

interface Props {
  category?: CategoryInfo | string
  name?: string
  nameEn?: string | null
  slug?: string
  className?: string
  clickable?: boolean
}

export default function CategoryBadge({
  category,
  name,
  nameEn,
  slug,
  className = '',
  clickable = true,
}: Props) {
  const { locale } = useLanguage()

  const rawName = typeof category === 'string' ? category : category?.name || name || ''
  const rawNameEn = typeof category === 'object' ? category?.nameEn : nameEn
  const categorySlug =
    (typeof category === 'object' ? category?.slug : slug) || generateSlug(rawName)

  const displayName = locale === 'en' && rawNameEn ? rawNameEn : rawName

  const badgeClasses = `inline-flex items-center rounded-md border border-[#c29b38]/40 bg-[#fdf4df] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#85631e] uppercase transition-all duration-150 hover:bg-[#faebd1] hover:border-[#c29b38]/70 hover:shadow-xs dark:border-[#c29b38]/40 dark:bg-[#c29b38]/15 dark:text-[#f4d48b] dark:hover:bg-[#c29b38]/25 ${className}`

  if (!clickable) {
    return <span className={badgeClasses}>{displayName}</span>
  }

  const ariaLabel =
    locale === 'en' ? `View category ${displayName}` : `Xem chuyên mục ${displayName}`

  return (
    <Link href={`/categories/${categorySlug}`} className={badgeClasses} aria-label={ariaLabel}>
      {displayName}
    </Link>
  )
}
