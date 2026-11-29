import { cookies } from 'next/headers'
import Link from '@/components/Link'
import { getAllCategoriesWithCount } from '@/lib/posts'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'Chuyên mục Pháp luật',
  description: 'Danh mục các chuyên mục phân tích và bình luận pháp lý chuyên sâu',
  canonicalPath: '/categories/',
})

export const revalidate = 30

export default async function CategoriesPage() {
  const cookieStore = await cookies()
  const locale = cookieStore.get('NEXT_LOCALE')?.value || 'vi'
  const categories = await getAllCategoriesWithCount()

  const headingTitle = locale === 'en' ? 'Legal Practice Areas' : 'Chuyên mục Pháp luật'
  const headingDesc =
    locale === 'en'
      ? 'In-depth legal analysis categories and judicial commentary published on the Law Blog.'
      : 'Các định dạng và lĩnh vực phân tích pháp lý chuyên sâu được xuất bản trên Công Nhân Pháp Lý.'

  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <div className="space-y-2 pt-6 pb-8 md:space-y-5">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-[#0F2942] sm:text-4xl sm:leading-10 md:text-5xl dark:text-gray-100">
          {headingTitle}
        </h1>
        <p className="text-lg leading-7 text-gray-600 dark:text-gray-300">{headingDesc}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 py-8 sm:grid-cols-2">
        {categories.map((cat) => {
          const displayName = locale === 'en' && cat.nameEn ? cat.nameEn : cat.name
          const countLabel = locale === 'en' ? `${cat.count} articles` : `${cat.count} bài viết`
          const viewLabel = locale === 'en' ? 'View →' : 'Xem →'

          return (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="group flex items-center justify-between rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#c29b38]/50 hover:shadow-md dark:border-gray-800 dark:bg-gray-900/60 dark:hover:border-[#c29b38]/50"
            >
              <div>
                <h2 className="font-serif text-lg font-bold text-[#0F2942] transition-colors group-hover:text-[#B45309] dark:text-gray-100 dark:group-hover:text-[#F4D48B]">
                  {displayName}
                </h2>
                <span className="text-sm text-gray-500 dark:text-gray-400">{countLabel}</span>
              </div>
              <span className="text-sm font-semibold text-[#c29b38] transition-transform duration-200 group-hover:translate-x-1">
                {viewLabel}
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
