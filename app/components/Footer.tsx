import Link from './Link'
import siteMetadata from '@/data/siteMetadata'
import SocialIcon from '@/components/social-icons'
import Logo from '@/data/logo.svg'
import { Phone, Mail, MapPin, Clock, ShieldCheck } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-gray-200 pt-12 pb-8 transition-colors dark:border-gray-800">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-12">
        {/* Cột 1: Về Công Nhân Pháp Lý & Tuyên ngôn sứ mệnh */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#c29b38]/30 bg-[#f0f5fa] p-2 text-[#0f2942] dark:border-[#c29b38]/40 dark:bg-[#0f1a26] dark:text-[#c29b38]">
              <Logo />
            </div>
            <span className="font-serif text-xl font-bold tracking-tight text-[#0f2942] dark:text-gray-100">
              {siteMetadata.headerTitle}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            {siteMetadata.description ||
              'Chuyên trang phân tích, chia sẻ kiến thức pháp luật và hỗ trợ bảo vệ quyền lợi hợp pháp cho cộng đồng doanh nghiệp và người dân.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <SocialIcon kind="mail" href={`mailto:${siteMetadata.email}`} size={5} />
            <SocialIcon kind="facebook" href={siteMetadata.facebook} size={5} />
            <SocialIcon kind="linkedin" href={siteMetadata.linkedin} size={5} />
            <SocialIcon kind="youtube" href={siteMetadata.youtube} size={5} />
            <SocialIcon kind="github" href={siteMetadata.github} size={5} />
          </div>
        </div>

        {/* Cột 2: Lĩnh vực Phân tích Trọng tâm */}
        <div className="space-y-3">
          <h3 className="font-serif text-base font-bold text-[#0f2942] dark:text-[#f4d48b]">
            Lĩnh vực Pháp luật
          </h3>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <li>
              <Link
                href="/tags/doanh-nghiep"
                className="transition-colors hover:text-[#0f2942] dark:hover:text-[#c29b38]"
              >
                Luật Doanh nghiệp & Đầu tư
              </Link>
            </li>
            <li>
              <Link
                href="/tags/dat-dai"
                className="transition-colors hover:text-[#0f2942] dark:hover:text-[#c29b38]"
              >
                Đất đai & Bất động sản
              </Link>
            </li>
            <li>
              <Link
                href="/tags/dan-su"
                className="transition-colors hover:text-[#0f2942] dark:hover:text-[#c29b38]"
              >
                Hợp đồng & Luật Dân sự
              </Link>
            </li>
            <li>
              <Link
                href="/tags/lao-dong"
                className="transition-colors hover:text-[#0f2942] dark:hover:text-[#c29b38]"
              >
                Lao động & Tiền lương
              </Link>
            </li>
            <li>
              <Link
                href="/tags/so-huu-tri-tue"
                className="transition-colors hover:text-[#0f2942] dark:hover:text-[#c29b38]"
              >
                Sở hữu Trí tuệ & Bản quyền
              </Link>
            </li>
          </ul>
        </div>

        {/* Cột 3: Văn phòng & Thông tin Liên hệ */}
        <div className="space-y-3">
          <h3 className="font-serif text-base font-bold text-[#0f2942] dark:text-[#f4d48b]">
            Văn phòng & Hỗ trợ
          </h3>
          <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-300">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c29b38]" />
              <span>{siteMetadata.address || 'Tầng 5, Tòa nhà Văn phòng, TP. Hồ Chí Minh'}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-[#c29b38]" />
              <span>
                Hotline:{' '}
                <a
                  href={`tel:${siteMetadata.phone || '0901234567'}`}
                  className="font-semibold text-[#0f2942] hover:underline dark:text-[#f4d48b]"
                >
                  {siteMetadata.phone || '0901.234.567'}
                </a>
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-[#c29b38]" />
              <a href={`mailto:${siteMetadata.email}`} className="hover:underline">
                {siteMetadata.email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-[#c29b38]" />
              <span>{siteMetadata.officeHours || 'T2 - T6: 08:00 - 17:30'}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Hộp Tuyên bố Miễn trừ Trách nhiệm Pháp lý (Legal Disclaimer) */}
      <div className="mt-10 rounded-xl border border-gray-200 bg-gray-50/60 p-4 text-xs leading-relaxed text-gray-500 transition-colors dark:border-gray-800/80 dark:bg-[#0f1a26]/40 dark:text-gray-400">
        <div className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#c29b38]" />
          <div>
            <strong className="font-semibold text-gray-700 dark:text-gray-300">
              Tuyên bố miễn trừ trách nhiệm:
            </strong>{' '}
            Toàn bộ thông tin, bài viết và tài liệu được chia sẻ trên Công Nhân Pháp Lý chỉ nhằm mục đích phổ
            biến kiến thức và tham khảo pháp lý chung, không cấu thành ý kiến tư vấn pháp lý chính
            thức cho bất kỳ vụ việc cụ thể nào. Độc giả vui lòng liên hệ trực tiếp luật sư để được
            hỗ trợ căn cứ theo hồ sơ thực tế.
          </div>
        </div>
      </div>

      {/* Dòng Bản quyền & Pháp nhân */}
      <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-gray-200/60 pt-6 text-xs text-gray-500 sm:flex-row dark:border-gray-800/60 dark:text-gray-400">
        <div>
          © {new Date().getFullYear()} {siteMetadata.headerTitle}. Toàn bộ bản quyền được bảo lưu.
        </div>
        <div className="flex gap-4">
          <Link href="/blog" className="hover:text-[#0f2942] dark:hover:text-[#c29b38]">
            Bài viết
          </Link>
          <span>•</span>
          <Link
            href={`mailto:${siteMetadata.email}`}
            className="hover:text-[#0f2942] dark:hover:text-[#c29b38]"
          >
            Chính sách bảo mật
          </Link>
          <span>•</span>
          <Link
            href={`mailto:${siteMetadata.email}`}
            className="hover:text-[#0f2942] dark:hover:text-[#c29b38]"
          >
            Liên hệ
          </Link>
        </div>
      </div>
    </footer>
  )
}
