"use server";

import { prisma } from "@law-blog/database";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { generateSlug } from "@/lib/slug";
import { triggerSiteRevalidate } from "@/lib/revalidate";

export interface CategoryWithStats {
  id: string;
  name: string;
  nameEn?: string | null;
  slug: string;
  postCount: number;
  publishedPostCount: number;
  totalViews: number;
  createdAt: Date;
  updatedAt: Date;
  isSystem?: boolean;
}

/**
 * Lấy danh sách toàn bộ chuyên mục kèm thống kê số bài viết & lượt xem
 */
export async function getCategoriesList(): Promise<CategoryWithStats[]> {
  try {
    const categories = await prisma.category.findMany({
      include: {
        posts: {
          select: {
            id: true,
            published: true,
            viewCount: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });

    return categories.map((cat) => {
      const postCount = cat.posts.length;
      const publishedPostCount = cat.posts.filter((p) => p.published).length;
      const totalViews = cat.posts.reduce((sum, p) => sum + (p.viewCount || 0), 0);

      return {
        id: cat.id,
        name: cat.name,
        nameEn: cat.nameEn,
        slug: cat.slug,
        postCount,
        publishedPostCount,
        totalViews,
        createdAt: cat.createdAt,
        updatedAt: cat.updatedAt,
        isSystem: cat.slug === "chuyen-muc-khac",
      };
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách chuyên mục:", error);
    return [];
  }
}

/**
 * Tạo chuyên mục mới
 */
export async function createCategoryAction(name: string, nameEn?: string) {
  const session = await auth();
  if (!session?.user?.email) {
    return { error: "Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn." };
  }

  const trimmedName = name?.trim();
  if (!trimmedName) {
    return { error: "Vui lòng nhập tên chuyên mục." };
  }

  const trimmedNameEn = nameEn?.trim() || null;

  const generatedSlug = generateSlug(trimmedName);
  if (!generatedSlug) {
    return { error: "Tên chuyên mục không hợp lệ để tạo đường dẫn tĩnh (slug)." };
  }

  try {
    const existingByName = await prisma.category.findFirst({
      where: {
        OR: [
          { name: { equals: trimmedName, mode: "insensitive" } },
          { slug: generatedSlug },
        ],
      },
    });

    if (existingByName) {
      return { error: `Chuyên mục "${trimmedName}" hoặc đường dẫn "${generatedSlug}" đã tồn tại.` };
    }

    const newCat = await prisma.category.create({
      data: {
        name: trimmedName,
        nameEn: trimmedNameEn,
        slug: generatedSlug,
      },
    });

    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/posts/new");

    await triggerSiteRevalidate({
      tags: ["categories", "posts"],
      paths: ["/", "/categories/", `/categories/${newCat.slug}/`],
    });

    return { success: true, category: newCat };
  } catch (error: any) {
    console.error("Lỗi tạo chuyên mục:", error);
    return { error: `Không thể tạo chuyên mục: ${error.message || "Lỗi không xác định"}` };
  }
}

/**
 * Cập nhật tên & slug chuyên mục
 */
export async function updateCategoryAction(id: string, name: string, nameEn?: string | null) {
  const session = await auth();
  if (!session?.user?.email) {
    return { error: "Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn." };
  }

  const trimmedName = name?.trim();
  if (!trimmedName) {
    return { error: "Vui lòng nhập tên chuyên mục." };
  }

  const trimmedNameEn = nameEn !== undefined ? (nameEn ? nameEn.trim() : null) : undefined;

  try {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return { error: "Chuyên mục không tồn tại." };
    }

    if (existing.slug === "chuyen-muc-khac") {
      return { error: "Chuyên mục mặc định của hệ thống không thể đổi tên." };
    }

    const generatedSlug = generateSlug(trimmedName);
    const conflict = await prisma.category.findFirst({
      where: {
        id: { not: id },
        OR: [
          { name: { equals: trimmedName, mode: "insensitive" } },
          { slug: generatedSlug },
        ],
      },
    });

    if (conflict) {
      return { error: `Tên chuyên mục "${trimmedName}" hoặc đường dẫn tĩnh đã được sử dụng.` };
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: trimmedName,
        nameEn: trimmedNameEn,
        slug: generatedSlug,
      },
    });

    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/posts");

    await triggerSiteRevalidate({
      tags: ["categories", "posts"],
      paths: Array.from(
        new Set([
          "/",
          "/categories/",
          `/categories/${existing.slug}/`,
          `/categories/${updated.slug}/`,
        ])
      ),
    });

    return { success: true, category: updated };
  } catch (error: any) {
    console.error("Lỗi cập nhật chuyên mục:", error);
    return { error: `Không thể cập nhật chuyên mục: ${error.message || "Lỗi không xác định"}` };
  }
}

/**
 * Xóa an toàn chuyên mục (Safe Delete):
 * Chuyển các bài viết chỉ thuộc chuyên mục này sang "Chuyên mục khác"
 */
export async function deleteCategoryAction(id: string) {
  const session = await auth();
  if (!session?.user?.email) {
    return { error: "Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn." };
  }

  try {
    const targetCategory = await prisma.category.findUnique({
      where: { id },
      include: {
        posts: {
          select: {
            id: true,
            categories: { select: { id: true } },
          },
        },
      },
    });

    if (!targetCategory) {
      return { error: "Chuyên mục không tồn tại." };
    }

    if (targetCategory.slug === "chuyen-muc-khac") {
      return { error: "Đây là chuyên mục mặc định của hệ thống dùng để lưu trữ an toàn, không thể xóa." };
    }

    // Thực hiện trong Transaction CSDL an toàn
    await prisma.$transaction(async (tx) => {
      // 1. Đảm bảo chuyên mục fallback "Chuyên mục khác" tồn tại
      const fallbackCategory = await tx.category.upsert({
        where: { slug: "chuyen-muc-khac" },
        update: {},
        create: {
          name: "Chuyên mục khác",
          slug: "chuyen-muc-khac",
        },
      });

      // 2. Di dời các bài viết
      for (const post of targetCategory.posts) {
        if (post.categories.length === 1) {
          // Bài chỉ có DUY NHẤT chuyên mục bị xóa -> Chuyển sang "Chuyên mục khác"
          await tx.post.update({
            where: { id: post.id },
            data: {
              categories: {
                disconnect: { id },
                connect: { id: fallbackCategory.id },
              },
            },
          });
        } else {
          // Bài có nhiều chuyên mục -> Chỉ gỡ liên kết với chuyên mục bị xóa
          await tx.post.update({
            where: { id: post.id },
            data: {
              categories: {
                disconnect: { id },
              },
            },
          });
        }
      }

      // 3. Xóa chuyên mục khỏi CSDL
      await tx.category.delete({ where: { id } });
    });

    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/posts");
    revalidatePath("/dashboard/posts/new");

    await triggerSiteRevalidate({
      tags: ["categories", "posts"],
      paths: ["/", "/categories/", `/categories/${targetCategory.slug}/`],
    });

    return { success: true };
  } catch (error: any) {
    console.error("Lỗi xóa chuyên mục:", error);
    return { error: `Không thể xóa chuyên mục: ${error.message || "Lỗi không xác định"}` };
  }
}
