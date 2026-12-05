"use server";

import { prisma } from "@law-blog/database";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { triggerSiteRevalidate } from "@/lib/revalidate";

export interface SiteContactSettingsInput {
  siteName?: string | null;
  description?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  officeHours?: string | null;
  facebook?: string | null;
  linkedin?: string | null;
  youtube?: string | null;
}

const DEFAULT_SITE_SETTINGS = {
  id: "default",
  siteName: "Công Nhân Pháp Lý",
  description: "Nơi chia sẻ góc nhìn pháp lý chuyên sâu, tối giản và khách quan.",
  address: "Tầng 5, Tòa nhà Văn phòng, TP. Hồ Chí Minh",
  phone: "0901.234.567",
  email: "address@yoursite.com",
  officeHours: "T2 - T6: 08:00 - 17:30",
  facebook: "https://facebook.com",
  linkedin: "https://www.linkedin.com",
  youtube: "https://youtube.com",
};

/**
 * Lấy cấu hình thông tin liên hệ chung của Website.
 * Nếu chưa tồn tại trong DB, trả về bộ giá trị mặc định.
 */
export async function getSiteSettings() {
  try {
    const db = prisma as any;
    const settings = await db.siteSetting.findUnique({
      where: { id: "default" },
    });

    if (!settings) {
      return DEFAULT_SITE_SETTINGS;
    }

    return settings;
  } catch (error) {
    console.error("Lỗi khi lấy thông tin cài đặt hệ thống:", error);
    return DEFAULT_SITE_SETTINGS;
  }
}

/**
 * Cập nhật cấu hình thông tin liên hệ chung của Website.
 * Chỉ cho phép người dùng có quyền SUPERADMIN.
 */
export async function updateSiteContactSettings(data: SiteContactSettingsInput) {
  try {
    const session = await auth();

    if ((session?.user as any)?.role !== "SUPERADMIN") {
      return { error: "Bạn không có quyền thực hiện thao tác này. Chỉ SUPERADMIN mới có thể cập nhật thông tin chung." };
    }

    const cleanData = {
      siteName: data.siteName?.trim() || null,
      description: data.description?.trim() || null,
      address: data.address?.trim() || null,
      phone: data.phone?.trim() || null,
      email: data.email?.trim() || null,
      officeHours: data.officeHours?.trim() || null,
      facebook: data.facebook?.trim() || null,
      linkedin: data.linkedin?.trim() || null,
      youtube: data.youtube?.trim() || null,
    };

    const db = prisma as any;
    const updated = await db.siteSetting.upsert({
      where: { id: "default" },
      update: cleanData,
      create: {
        id: "default",
        ...cleanData,
      },
    });

    revalidatePath("/dashboard/settings");
    revalidatePath("/");

    await triggerSiteRevalidate({
      tags: ["settings"],
      paths: ["/"],
    });

    return { success: true, settings: updated };
  } catch (error: any) {
    console.error("Lỗi khi cập nhật thông tin liên hệ:", error);
    return { error: error.message || "Đã xảy ra lỗi khi lưu thông tin liên hệ." };
  }
}
