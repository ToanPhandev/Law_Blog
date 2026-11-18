'use client'

import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/lib/i18n/LanguageContext'
import {
  ExpandingSearchDock,
  type SearchCategory,
  type SearchDocument,
} from '@/components/ui/expanding-search-dock-shadcnui'

interface SearchButtonProps {
  categories?: SearchCategory[]
}

const SearchButton = ({ categories = [] }: SearchButtonProps) => {
  const { t, locale } = useLanguage()
  const router = useRouter()
  const [documents, setDocuments] = useState<SearchDocument[]>([])
  const [hasLoaded, setHasLoaded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleOpen = useCallback(async () => {
    if (hasLoaded || isLoading) return
    setIsLoading(true)
    try {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
      const res = await fetch(`${basePath}/search.json/`, { cache: 'no-store' })
      if (res.ok) {
        const data = (await res.json()) as SearchDocument[]
        setDocuments(Array.isArray(data) ? data : [])
        setHasLoaded(true)
      }
    } catch (error) {
      console.error('Lỗi tải dữ liệu tìm kiếm:', error)
    } finally {
      setIsLoading(false)
    }
  }, [hasLoaded, isLoading])

  return (
    <ExpandingSearchDock
      documents={documents}
      categories={categories}
      isLoading={isLoading}
      locale={locale}
      placeholder={t('blog.searchPlaceholder')}
      onOpenAction={handleOpen}
      onSelectResultAction={(doc) => router.push(doc.url)}
    />
  )
}

export default SearchButton
