'use client'

import Link from './Link'
import siteMetadata from '@/data/siteMetadata'
import SocialIcon from '@/components/social-icons'
import Logo from '@/data/logo.svg'
import { Phone, Mail, MapPin, Clock, ShieldCheck } from 'lucide-react'
import { type ContactSettings } from '@/lib/settings'
import { useLanguage } from '@/lib/i18n/LanguageContext'

export interface FooterCategoryItem {
  id?: string
  name: string
  nameEn?: string | null
  slug: string
  count?: number
}

export default function Footer({
  contactSettings,
  categories = [],
}: {
  contactSettings?: ContactSettings
  categories?: FooterCategoryItem[]
} = {}) {
  const { locale, dict } = useLanguage()

  const settings: ContactSettings = {
    siteName: contactSettings?.siteName || siteMetadata.headerTitle,
    description: contactSettings?.description || siteMetadata.description,
    email: contactSettings?.email || '',
    phone: contactSettings?.phone || '',
    address: contactSettings?.address || '',
    officeHours: contactSettings?.officeHours || '',
    facebook: contactSettings?.facebook || '',
    linkedin: contactSettings?.linkedin || '',
    youtube: contactSettings?.youtube || '',
  }

  const hasAnyContactInfo = Boolean(
    settings.address || settings.phone || settings.email || settings.officeHours
  )

  const hasAnySocial = Boolean(
    settings.email || settings.facebook || settings.linkedin || settings.youtube
  )

  return (
    <footer className="mt-20 border-t border-gray-200 pt-12 pb-8 transition-colors dark:border-gray-800">
      <div
        className={`grid grid-cols-1 gap-8 ${
          hasAnyContactInfo ? 'md:grid-cols-3' : 'md:grid-cols-2'
        } lg:gap-12`}
      >
        {/* Cột 1: Về đơn vị & Tuyên ngôn sứ mệnh */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#c29b38]/30 bg-[#f0f5fa] p-2 text-[#0f2942] dark:border-[#c29b38]/40 dark:bg-[#0f1a26] dark:text-[#c29b38]">
              <Logo />
            </div>
            <span className="font-serif text-xl font-bold tracking-tight text-[#0f2942] dark:text-gray-100">
              {settings.siteName}
            </span>
          </div>

          {settings.description && (
            <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
              {settings.description}
            </p>
          )}

          {hasAnySocial && (
            <div className="flex flex-wrap gap-3 pt-2">
              {settings.email && (
                <SocialIcon kind="mail" href={`mailto:${settings.email}`} size={5} />
              )}
              {settings.facebook && (
                <SocialIcon kind="facebook" href={settings.facebook} size={5} />
              )}
              {settings.linkedin && (
                <SocialIcon kind="linkedin" href={settings.linkedin} size={5} />
              )}
              {settings.youtube && <SocialIcon kind="youtube" href={settings.youtube} size={5} />}
            </div>
          )}
        </div>

        {/* Cột 2: Chuyên mục Pháp luật */}
        <div className="space-y-3">
          <h3 className="font-serif text-base font-bold text-[#0f2942] dark:text-[#f4d48b]">
            {dict.footer.categoriesTitle}
          </h3>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
            {categories.length > 0 ? (
              categories.map((cat) => {
                const displayName = cat.nameEn && locale === 'en' ? cat.nameEn : cat.name
                return (
                  <li key={cat.slug}>
                    <Link
                      href={`/categories/${cat.slug}`}
                      className="transition-colors hover:text-[#0f2942] dark:hover:text-[#c29b38]"
                    >
                      {displayName}
                    </Link>
                  </li>
                )
              })
            ) : (
              <li>
                <Link
                  href="/categories"
                  className="transition-colors hover:text-[#0f2942] dark:hover:text-[#c29b38]"
                >
                  {dict.categories.allCategories}
                </Link>
              </li>
            )}
          </ul>
        </div>

        {/* Cột 3: Văn phòng & Thông tin Liên hệ (Tự ẩn và cân đối khi trống) */}
        {hasAnyContactInfo && (
          <div className="space-y-3">
            <h3 className="font-serif text-base font-bold text-[#0f2942] dark:text-[#f4d48b]">
              {dict.footer.contactTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-300">
              {settings.address && (
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c29b38]" />
                  <span>{settings.address}</span>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-[#c29b38]" />
                  <span>
                    {dict.contact.phone}:{' '}
                    <a
                      href={`tel:${settings.phone.replace(/[^0-9+]/g, '')}`}
                      className="font-semibold text-[#0f2942] hover:underline dark:text-[#f4d48b]"
                    >
                      {settings.phone}
                    </a>
                  </span>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-[#c29b38]" />
                  <a href={`mailto:${settings.email}`} className="hover:underline">
                    {settings.email}
                  </a>
                </li>
              )}
              {settings.officeHours && (
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-[#c29b38]" />
                  <span>{settings.officeHours}</span>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      {/* Hộp Tuyên bố Miễn trừ Trách nhiệm Pháp lý (Legal Disclaimer) */}
      <div className="mt-10 rounded-xl border border-gray-200 bg-gray-50/60 p-4 text-xs leading-relaxed text-gray-500 transition-colors dark:border-gray-800/80 dark:bg-[#0f1a26]/40 dark:text-gray-400">
        <div className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#c29b38]" />
          <div>
            <strong className="font-semibold text-gray-700 dark:text-gray-300">
              {locale === 'en' ? 'Legal Disclaimer:' : 'Tuyên bố miễn trừ trách nhiệm:'}
            </strong>{' '}
            {locale === 'en'
              ? `All information, legal analysis, and reference documents published on ${settings.siteName} are provided for general educational and informational purposes only and do not constitute formal legal advice for any specific legal situation. Please consult directly with a qualified attorney regarding your particular case.`
              : `Toàn bộ thông tin, bài viết và tài liệu được chia sẻ trên ${settings.siteName} chỉ nhằm mục đích phổ biến kiến thức và tham khảo pháp lý chung, không cấu thành ý kiến tư vấn pháp lý chính thức cho bất kỳ vụ việc cụ thể nào. Độc giả vui lòng liên hệ trực tiếp luật sư để được hỗ trợ căn cứ theo hồ sơ thực tế.`}
          </div>
        </div>
      </div>

      {/* Dòng Bản quyền & Pháp nhân */}
      <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-gray-200/60 pt-6 text-xs text-gray-500 sm:flex-row dark:border-gray-800/60 dark:text-gray-400">
        <div>
          © {new Date().getFullYear()} {settings.siteName}. {dict.footer.allRightsReserved}
        </div>
        <div className="flex gap-4">
          <Link href="/blog" className="hover:text-[#0f2942] dark:hover:text-[#c29b38]">
            {dict.home.allArticles}
          </Link>
          {settings.email && (
            <>
              <span>•</span>
              <Link
                href={`mailto:${settings.email}`}
                className="hover:text-[#0f2942] dark:hover:text-[#c29b38]"
              >
                {locale === 'en' ? 'Privacy Policy' : 'Chính sách bảo mật'}
              </Link>
              <span>•</span>
              <Link
                href={`mailto:${settings.email}`}
                className="hover:text-[#0f2942] dark:hover:text-[#c29b38]"
              >
                {dict.nav.contact}
              </Link>
            </>
          )}
        </div>
      </div>
    </footer>
  )
}
