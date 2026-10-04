import React from 'react'

interface Props {
  name: string
  className?: string
}

export default function CategoryBadge({ name, className = '' }: Props) {
  return (
    <span
      className={`inline-flex items-center rounded-md border border-[#c29b38]/40 bg-[#fdf4df] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#85631e] uppercase transition-colors dark:border-[#c29b38]/40 dark:bg-[#c29b38]/15 dark:text-[#f4d48b] ${className}`}
    >
      {name}
    </span>
  )
}
