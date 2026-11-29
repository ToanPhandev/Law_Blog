import AuthorLayout, { AuthorContent } from '@/layouts/AuthorLayout'
import { genPageMetadata } from 'app/seo'
import { prisma } from '@law-blog/database'
import siteMetadata from '@/data/siteMetadata'

export const metadata = genPageMetadata({
  title: 'Giới thiệu về Ban biên tập & Luật sư',
  description: 'Thông tin đội ngũ luật sư và chuyên gia tư vấn pháp lý của Công Nhân Pháp Lý',
  canonicalPath: '/about/',
})

export const revalidate = 30

export default async function Page() {
  const authorUser = await prisma.user
    .findFirst({
      where: { role: 'SUPERADMIN' },
    })
    .catch((err) => {
      console.error('Lỗi khi lấy thông tin tác giả:', err)
      return null
    })

  const authorContent: AuthorContent = {
    name: authorUser?.name || siteMetadata.author,
    avatar: authorUser?.avatar || '/static/images/avatar.png',
    occupation: 'Luật sư / Quản trị viên',
    company: 'Công Nhân Pháp Lý & Tư vấn Pháp lý',
    email: authorUser?.email || siteMetadata.email,
    linkedin: authorUser?.linkedIn || siteMetadata.linkedin,
    github: siteMetadata.github,
    twitter: siteMetadata.twitter,
  }

  return (
    <AuthorLayout content={authorContent}>
      <div className="space-y-4 text-gray-700 dark:text-gray-300">
        <p>
          Chào mừng bạn đến với <strong>Công Nhân Pháp Lý</strong> – Trang thông tin, phân tích và
          tư vấn pháp lý chuyên sâu.
        </p>
        {authorUser?.bio ? (
          <p>{authorUser.bio}</p>
        ) : (
          <>
            <p>
              Chúng tôi là đội ngũ luật sư, chuyên gia pháp lý tận tâm với sứ mệnh phổ biến kiến
              thức pháp luật Việt Nam một cách dễ hiểu, chính xác và kịp thời nhất tới cộng đồng
              doanh nghiệp và người dân.
            </p>
            <p>
              Các bài viết trên Công Nhân Pháp Lý tập trung vào 4 chuyên mục chuyên sâu: Phân tích
              bản án sơ bộ, Phân tích bản án chi tiết, Bình luận luật mới và Bình luận tình huống
              pháp lý.
            </p>
          </>
        )}
      </div>
    </AuthorLayout>
  )
}
