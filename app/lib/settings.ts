import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { prisma } from '@law-blog/database'
import siteMetadata from '@/data/siteMetadata'

export interface ContactSettings {
  siteName: string
  description: string
  address: string | null
  phone: string | null
  email: string | null
  officeHours: string | null
  facebook: string | null
  linkedin: string | null
  youtube: string | null
}

interface PrismaSiteSettingRecord {
  siteName?: string | null
  description?: string | null
  address?: string | null
  phone?: string | null
  email?: string | null
  officeHours?: string | null
  facebook?: string | null
  linkedin?: string | null
  youtube?: string | null
}

interface PrismaWithSiteSetting {
  siteSetting: {
    findUnique: (args: { where: { id: string } }) => Promise<PrismaSiteSettingRecord | null>
  }
}

const getCachedSiteSetting = unstable_cache(
  async () => {
    const db = prisma as unknown as PrismaWithSiteSetting
    return db.siteSetting.findUnique({
      where: { id: 'default' },
    })
  },
  ['site-contact-settings'],
  { revalidate: 3600, tags: ['settings'] }
)

/**
 * Lấy thông tin liên hệ chung từ CSDL với fallback cấu hình mặc định.
 */
export const getSiteContactSettings = cache(async (): Promise<ContactSettings> => {
  try {
    const settings = await getCachedSiteSetting()

    if (!settings) {
      return {
        siteName: siteMetadata.headerTitle || 'Công Nhân Pháp Lý',
        description: siteMetadata.description || '',
        address: siteMetadata.address || null,
        phone: siteMetadata.phone || null,
        email: siteMetadata.email || null,
        officeHours: siteMetadata.officeHours || null,
        facebook: siteMetadata.facebook || null,
        linkedin: siteMetadata.linkedin || null,
        youtube: siteMetadata.youtube || null,
      }
    }

    return {
      siteName: settings.siteName?.trim() || siteMetadata.headerTitle || 'Công Nhân Pháp Lý',
      description: settings.description?.trim() || '',
      address: settings.address?.trim() || null,
      phone: settings.phone?.trim() || null,
      email: settings.email?.trim() || null,
      officeHours: settings.officeHours?.trim() || null,
      facebook: settings.facebook?.trim() || null,
      linkedin: settings.linkedin?.trim() || null,
      youtube: settings.youtube?.trim() || null,
    }
  } catch (error) {
    console.error('Lỗi khi lấy thông tin liên hệ từ CSDL:', error)
    return {
      siteName: siteMetadata.headerTitle || 'Công Nhân Pháp Lý',
      description: siteMetadata.description || '',
      address: siteMetadata.address || null,
      phone: siteMetadata.phone || null,
      email: siteMetadata.email || null,
      officeHours: siteMetadata.officeHours || null,
      facebook: siteMetadata.facebook || null,
      linkedin: siteMetadata.linkedin || null,
      youtube: siteMetadata.youtube || null,
    }
  }
})
