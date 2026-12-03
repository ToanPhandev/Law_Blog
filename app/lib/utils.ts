import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Ước tính thời gian đọc (phút) từ nội dung bài viết HTML/Markdown.
 */
export function estimateReadingMinutes(content?: string | null): number {
  if (!content) return 1
  const plainText = content
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!plainText) return 1
  const words = plainText.split(' ').filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}
