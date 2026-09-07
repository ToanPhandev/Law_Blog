"use server";

import { PrismaClient } from "@prisma/client";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { generateSlug } from "@/lib/slug";

const prisma = new PrismaClient();

export interface PostInputData {
  title: string;
  slug?: string;
  excerpt?: string;
  content: string;
  coverImage?: string;
  published?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  categoryNames?: string[];
  tagNames?: string[];
  legalDocIds?: string[];
}

/**
 * Lấy danh sách chuyên mục, thẻ tag và văn bản luật để hiển thị gợi ý khi soạn bài
 */
export async function getPostTaxonomies() {
  try {
    const [categories, tags, legalDocs] = await Promise.all([
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      prisma.tag.findMany({ orderBy: { name: "asc" } }),
      prisma.legalDocument.findMany({
        select: { id: true, title: true, documentNo: true, issuingBody: true },
        orderBy: { title: "asc" },
      }),
    ]);

    return { categories, tags, legalDocs };
  } catch (error) {
    console.error("Lỗi lấy danh mục taxonomy:", error);
    return { categories: [], tags: [], legalDocs: [] };
  }
}

/**
 * Tạo bài viết mới
 */
export async function createPostAction(data: PostInputData) {
  const session = await auth();
  const userId = (session?.user as any)?.id;

  if (!userId) {
    return { error: "Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn." };
  }

  if (!data.title?.trim()) {
    return { error: "Vui lòng nhập tiêu đề bài viết." };
  }

  if (!data.content?.trim()) {
    return { error: "Vui lòng nhập nội dung bài viết." };
  }

  try {
    // 1. Tạo slug chuẩn
    let baseSlug = (data.slug?.trim() ? generateSlug(data.slug) : generateSlug(data.title)) || "bai-viet";
    let finalSlug = baseSlug;
    let count = 1;

    // Đảm bảo tính duy nhất của slug
    while (await prisma.post.findUnique({ where: { slug: finalSlug } })) {
      finalSlug = `${baseSlug}-${count}`;
      count++;
    }

    // 2. Xử lý Chuyên mục (connectOrCreate)
    const categoryConnect = (data.categoryNames || [])
      .map((name) => name.trim())
      .filter(Boolean)
      .map((name) => ({
        where: { name },
        create: { name, slug: generateSlug(name) },
      }));

    // 3. Xử lý Thẻ Tag (connectOrCreate)
    const tagConnect = (data.tagNames || [])
      .map((name) => name.trim())
      .filter(Boolean)
      .map((name) => ({
        where: { name },
        create: { name, slug: generateSlug(name) },
      }));

    // 4. Xử lý Văn bản luật liên quan
    const legalDocConnect = (data.legalDocIds || []).map((id) => ({ id }));

    // 5. Lưu vào Database
    const newPost = await prisma.post.create({
      data: {
        title: data.title.trim(),
        slug: finalSlug,
        excerpt: data.excerpt?.trim() || null,
        content: data.content,
        coverImage: data.coverImage || null,
        published: !!data.published,
        seoTitle: data.seoTitle?.trim() || data.title.trim(),
        seoDescription: data.seoDescription?.trim() || data.excerpt?.trim() || null,
        authorId: userId,
        categories: {
          connectOrCreate: categoryConnect,
        },
        tags: {
          connectOrCreate: tagConnect,
        },
        legalDocs: {
          connect: legalDocConnect,
        },
      },
    });

    revalidatePath("/dashboard/posts");
    revalidatePath("/");

    return { success: true, post: newPost };
  } catch (error: any) {
    console.error("Lỗi khi tạo bài viết:", error);
    return { error: `Không thể tạo bài viết: ${error.message || "Lỗi không xác định"}` };
  }
}

/**
 * Cập nhật bài viết
 */
export async function updatePostAction(id: string, data: PostInputData) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const userRole = (session?.user as any)?.role;

  if (!userId) {
    return { error: "Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn." };
  }

  try {
    const existingPost = await prisma.post.findUnique({
      where: { id },
      select: { authorId: true, slug: true },
    });

    if (!existingPost) {
      return { error: "Bài viết không tồn tại." };
    }

    // Kiểm tra quyền sửa bài
    if (userRole !== "SUPERADMIN" && existingPost.authorId !== userId) {
      return { error: "Bạn không có quyền chỉnh sửa bài viết này." };
    }

    // Kiểm tra slug mới
    let finalSlug = existingPost.slug;
    if (data.slug && data.slug !== existingPost.slug) {
      const candidateSlug = generateSlug(data.slug);
      const conflict = await prisma.post.findUnique({ where: { slug: candidateSlug } });
      if (conflict && conflict.id !== id) {
        return { error: `Đường dẫn tĩnh "${candidateSlug}" đã được sử dụng bởi bài viết khác.` };
      }
      finalSlug = candidateSlug;
    }

    // Xử lý Chuyên mục
    const categoryConnect = (data.categoryNames || [])
      .map((name) => name.trim())
      .filter(Boolean)
      .map((name) => ({
        where: { name },
        create: { name, slug: generateSlug(name) },
      }));

    // Xử lý Thẻ Tag
    const tagConnect = (data.tagNames || [])
      .map((name) => name.trim())
      .filter(Boolean)
      .map((name) => ({
        where: { name },
        create: { name, slug: generateSlug(name) },
      }));

    // Xử lý Văn bản luật liên quan
    const legalDocConnect = (data.legalDocIds || []).map((docId) => ({ id: docId }));

    const updatedPost = await prisma.post.update({
      where: { id },
      data: {
        title: data.title?.trim(),
        slug: finalSlug,
        excerpt: data.excerpt?.trim() || null,
        content: data.content,
        coverImage: data.coverImage || null,
        published: !!data.published,
        seoTitle: data.seoTitle?.trim() || data.title?.trim(),
        seoDescription: data.seoDescription?.trim() || data.excerpt?.trim() || null,
        categories: {
          set: [], // Xóa các liên kết cũ
          connectOrCreate: categoryConnect,
        },
        tags: {
          set: [],
          connectOrCreate: tagConnect,
        },
        legalDocs: {
          set: [],
          connect: legalDocConnect,
        },
      },
    });

    revalidatePath("/dashboard/posts");
    revalidatePath(`/dashboard/posts/${id}/edit`);

    return { success: true, post: updatedPost };
  } catch (error: any) {
    console.error("Lỗi khi cập nhật bài viết:", error);
    return { error: `Không thể cập nhật bài viết: ${error.message || "Lỗi không xác định"}` };
  }
}

/**
 * Xóa bài viết
 */
export async function deletePostAction(id: string) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const userRole = (session?.user as any)?.role;

  if (!userId) {
    return { error: "Bạn chưa đăng nhập." };
  }

  try {
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return { error: "Bài viết không tồn tại." };

    if (userRole !== "SUPERADMIN" && post.authorId !== userId) {
      return { error: "Bạn không có quyền xóa bài viết này." };
    }

    await prisma.post.delete({ where: { id } });

    revalidatePath("/dashboard/posts");
    return { success: true };
  } catch (error: any) {
    return { error: `Không thể xóa bài viết: ${error.message}` };
  }
}

/**
 * Đổi nhanh trạng thái Xuất bản / Bản nháp
 */
export async function togglePublishAction(id: string) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const userRole = (session?.user as any)?.role;

  if (!userId) {
    return { error: "Bạn chưa đăng nhập." };
  }

  try {
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return { error: "Bài viết không tồn tại." };

    if (userRole !== "SUPERADMIN" && post.authorId !== userId) {
      return { error: "Bạn không có quyền thay đổi trạng thái bài viết này." };
    }

    const updated = await prisma.post.update({
      where: { id },
      data: { published: !post.published },
    });

    revalidatePath("/dashboard/posts");
    return { success: true, published: updated.published };
  } catch (error: any) {
    return { error: `Không thể cập nhật: ${error.message}` };
  }
}
