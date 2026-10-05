import React from 'react'
import Link from './Link'
import { generateSlug } from '@/lib/slug'

interface Props {
  name: string
  slug?: string
  className?: string
  clickable?: boolean
}

export default function CategoryBadge({ name, slug, className = '', clickable = true }: Props) {
  const categorySlug = slug || generateSlug(name)
  const badgeClasses = `inline-flex items-center rounded-md border border-[#c29b38]/40 bg-[#fdf4df] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#85631e] uppercase transition-all duration-150 hover:bg-[#faebd1] hover:border-[#c29b38]/70 hover:shadow-xs dark:border-[#c29b38]/40 dark:bg-[#c29b38]/15 dark:text-[#f4d48b] dark:hover:bg-[#c29b38]/25 ${className}`

  if (!clickable) {
    return <span className={badgeClasses}>{name}</span>
  }

  return (
    <Link
      href={`/categories/${categorySlug}`}
      className={badgeClasses}
      aria-label={`Xem chuyên mục ${name}`}
    >
      {name}
    </Link>
  )
}
