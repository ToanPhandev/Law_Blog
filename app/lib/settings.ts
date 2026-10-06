import { cache } from 'react'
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

/**
 * Lấy thông tin liên hệ chung từ CSDL với fallback cấu hình mặc định.
 * Tự động cache theo từng request trong Next.js App Router.
 */
export const getSiteContactSettings = cache(async (): Promise<ContactSettings> => {
  try {
    const db = prisma as unknown as PrismaWithSiteSetting
    const settings = await db.siteSetting.findUnique({
      where: { id: 'default' },
    })

    return {
      siteName: settings?.siteName?.trim() || siteMetadata.headerTitle || 'Công Nhân Pháp Lý',
      description: settings?.description?.trim() || siteMetadata.description || '',
      address: settings?.address?.trim() ?? (siteMetadata.address || null),
      phone: settings?.phone?.trim() ?? (siteMetadata.phone || null),
      email: settings?.email?.trim() ?? (siteMetadata.email || null),
      officeHours: settings?.officeHours?.trim() ?? (siteMetadata.officeHours || null),
      facebook: settings?.facebook?.trim() ?? (siteMetadata.facebook || null),
      linkedin: settings?.linkedin?.trim() ?? (siteMetadata.linkedin || null),
      youtube: settings?.youtube?.trim() ?? (siteMetadata.youtube || null),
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
