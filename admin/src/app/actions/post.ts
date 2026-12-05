"use server";

import { prisma } from "@law-blog/database";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { generateSlug } from "@/lib/slug";
import { parsePdfBufferToArticle } from "@/lib/pdfParser";
import { triggerSiteRevalidate } from "@/lib/revalidate";

export interface PostInputData {
  title: string;
  slug?: string;
  excerpt?: string;
  content: string;
  coverImage?: string;
  published?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  titleEn?: string;
  excerptEn?: string;
  contentEn?: string;
  seoTitleEn?: string;
  seoDescriptionEn?: string;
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
        titleEn: data.titleEn?.trim() || null,
        excerptEn: data.excerptEn?.trim() || null,
        contentEn: data.contentEn?.trim() || null,
        seoTitleEn: data.seoTitleEn?.trim() || data.titleEn?.trim() || null,
        seoDescriptionEn: data.seoDescriptionEn?.trim() || data.excerptEn?.trim() || null,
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

    if (newPost.published) {
      await triggerSiteRevalidate({
        tags: ["posts", "categories"],
        paths: ["/", "/blog/", `/blog/${newPost.slug}/`, "/categories/"],
      });
    }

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
        titleEn: data.titleEn !== undefined ? data.titleEn?.trim() || null : undefined,
        excerptEn: data.excerptEn !== undefined ? data.excerptEn?.trim() || null : undefined,
        contentEn: data.contentEn !== undefined ? data.contentEn?.trim() || null : undefined,
        seoTitleEn: data.seoTitleEn !== undefined ? data.seoTitleEn?.trim() || null : undefined,
        seoDescriptionEn:
          data.seoDescriptionEn !== undefined ? data.seoDescriptionEn?.trim() || null : undefined,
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

    const revalidatePaths = Array.from(
      new Set([
        "/",
        "/blog/",
        `/blog/${finalSlug}/`,
        `/blog/${existingPost.slug}/`,
        "/categories/",
      ])
    );
    await triggerSiteRevalidate({
      tags: ["posts", "categories"],
      paths: revalidatePaths,
    });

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
    await triggerSiteRevalidate({
      tags: ["posts", "categories"],
      paths: ["/", "/blog/", `/blog/${post.slug}/`, "/categories/"],
    });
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
    await triggerSiteRevalidate({
      tags: ["posts", "categories"],
      paths: ["/", "/blog/", `/blog/${post.slug}/`, "/categories/"],
    });
    return { success: true, published: updated.published };
  } catch (error: any) {
    return { error: `Không thể cập nhật: ${error.message}` };
  }
}

/**
 * Tự động lưu bản nháp ngầm vào Database (Auto-save)
 * Dành cho tác giả đang viết dang dở, tránh mất mát dữ liệu
 */
export async function autoSavePostAction(data: PostInputData & { id?: string | null }) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const userRole = (session?.user as any)?.role;

  if (!userId) {
    return { error: "Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn." };
  }

  const trimmedTitle = data.title?.trim();
  const trimmedContent = data.content?.trim();
  const trimmedTitleEn = data.titleEn?.trim();
  const trimmedContentEn = data.contentEn?.trim();

  const hasVi = Boolean(trimmedTitle || (trimmedContent && trimmedContent !== "<p></p>"));
  const hasEn = Boolean(trimmedTitleEn || (trimmedContentEn && trimmedContentEn !== "<p></p>"));

  // Bỏ qua nếu cả tiếng Việt và tiếng Anh đều chưa có nội dung
  if (!hasVi && !hasEn) {
    return { error: "Bài viết chưa có nội dung để lưu." };
  }

  try {
    const finalTitle = trimmedTitle || trimmedTitleEn || `Bản nháp tự động - ${new Date().toLocaleTimeString("vi-VN")}`;

    // Xử lý Chuyên mục (connectOrCreate)
    const categoryConnect = (data.categoryNames || [])
      .map((name) => name.trim())
      .filter(Boolean)
      .map((name) => ({
        where: { name },
        create: { name, slug: generateSlug(name) },
      }));

    // Xử lý Thẻ Tag (connectOrCreate)
    const tagConnect = (data.tagNames || [])
      .map((name) => name.trim())
      .filter(Boolean)
      .map((name) => ({
        where: { name },
        create: { name, slug: generateSlug(name) },
      }));

    // Xử lý Văn bản luật liên quan
    const legalDocConnect = (data.legalDocIds || []).map((docId) => ({ id: docId }));

    // TH1: Bài viết đã tồn tại (Đang sửa hoặc đã từng được auto-save tạo ID)
    if (data.id) {
      const existingPost = await prisma.post.findUnique({
        where: { id: data.id },
        select: { authorId: true, slug: true, published: true },
      });

      if (!existingPost) {
        return { error: "Bài viết không tồn tại." };
      }

      if (userRole !== "SUPERADMIN" && existingPost.authorId !== userId) {
        return { error: "Bạn không có quyền chỉnh sửa bài viết này." };
      }

      let finalSlug = existingPost.slug;
      if (data.slug && data.slug !== existingPost.slug) {
        const candidateSlug = generateSlug(data.slug);
        const conflict = await prisma.post.findUnique({ where: { slug: candidateSlug } });
        if (!conflict || conflict.id === data.id) {
          finalSlug = candidateSlug;
        }
      }

      const updated = await prisma.post.update({
        where: { id: data.id },
        data: {
          title: finalTitle,
          slug: finalSlug,
          excerpt: data.excerpt?.trim() || null,
          content: data.content || "",
          coverImage: data.coverImage || null,
          published: existingPost.published, // Giữ nguyên trạng thái xuất bản
          seoTitle: data.seoTitle?.trim() || finalTitle,
          seoDescription: data.seoDescription?.trim() || data.excerpt?.trim() || null,
          titleEn: data.titleEn !== undefined ? data.titleEn?.trim() || null : undefined,
          excerptEn: data.excerptEn !== undefined ? data.excerptEn?.trim() || null : undefined,
          contentEn: data.contentEn !== undefined ? data.contentEn?.trim() || null : undefined,
          seoTitleEn: data.seoTitleEn !== undefined ? data.seoTitleEn?.trim() || null : undefined,
          seoDescriptionEn:
            data.seoDescriptionEn !== undefined ? data.seoDescriptionEn?.trim() || null : undefined,
          categories: {
            set: [],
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
        select: { id: true, updatedAt: true },
      });

      revalidatePath("/dashboard/posts");
      if (existingPost.published) {
        await triggerSiteRevalidate({
          tags: ["posts", "categories"],
          paths: ["/", "/blog/", `/blog/${finalSlug}/`, "/categories/"],
        });
      }
      return { success: true, id: updated.id, updatedAt: updated.updatedAt };
    }

    // TH2: Bài viết hoàn toàn mới -> Tạo bản nháp đầu tiên vào DB
    let baseSlug = (data.slug?.trim() ? generateSlug(data.slug) : generateSlug(finalTitle)) || "ban-nhap";
    let finalSlug = baseSlug;
    let count = 1;

    while (await prisma.post.findUnique({ where: { slug: finalSlug } })) {
      finalSlug = `${baseSlug}-${count}`;
      count++;
    }

    const newPost = await prisma.post.create({
      data: {
        title: finalTitle,
        slug: finalSlug,
        excerpt: data.excerpt?.trim() || null,
        content: data.content || "",
        coverImage: data.coverImage || null,
        published: false, // Luôn lưu dạng bản nháp khi tự động lưu
        seoTitle: data.seoTitle?.trim() || finalTitle,
        seoDescription: data.seoDescription?.trim() || data.excerpt?.trim() || null,
        titleEn: data.titleEn?.trim() || null,
        excerptEn: data.excerptEn?.trim() || null,
        contentEn: data.contentEn?.trim() || null,
        seoTitleEn: data.seoTitleEn?.trim() || data.titleEn?.trim() || null,
        seoDescriptionEn: data.seoDescriptionEn?.trim() || data.excerptEn?.trim() || null,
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
      select: { id: true, updatedAt: true },
    });

    revalidatePath("/dashboard/posts");
    return { success: true, id: newPost.id, updatedAt: newPost.updatedAt };
  } catch (error: any) {
    console.error("Lỗi khi tự động lưu bản nháp bài viết:", error);
    return { error: `Lỗi tự lưu: ${error.message || "Lỗi kết nối"}` };
  }
}

/**
 * Bóc tách nội dung file PDF tải lên và trả về cấu trúc bài viết
 */
export async function parsePdfAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.email) {
    return { error: "Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn." };
  }

  const file = formData.get("file") as File;
  if (!file) {
    return { error: "Không tìm thấy file PDF tải lên." };
  }

  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    return { error: "Vui lòng chỉ tải lên file có định dạng PDF (.pdf)." };
  }

  // Giới hạn kích thước file 25MB
  if (file.size > 25 * 1024 * 1024) {
    return { error: "Dung lượng file PDF vượt quá giới hạn cho phép (tối đa 25MB)." };
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const uint8 = new Uint8Array(arrayBuffer);
    const { parsePdfBufferToArticle } = await import("@/lib/pdfParser");
    const result = await parsePdfBufferToArticle(uint8, file.name);

    return {
      success: true,
      data: result,
    };
  } catch (error: any) {
    console.error("Lỗi khi bóc tách file PDF:", error);
    return { error: `Không thể đọc nội dung file PDF: ${error.message || "Lỗi định dạng tài liệu"}` };
  }
}


