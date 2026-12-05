import CategoriesGrid from '@/components/CategoriesGrid'
import { getAllCategoriesWithCount } from '@/lib/posts'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'Chuyên mục Pháp luật',
  description: 'Danh mục các chuyên mục phân tích và bình luận pháp lý chuyên sâu',
  canonicalPath: '/categories/',
})

export const revalidate = 3600

export default async function CategoriesPage() {
  const categories = await getAllCategoriesWithCount()

  return <CategoriesGrid categories={categories} />
}
