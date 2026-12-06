import { supabase } from "./supabaseClient";

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
export const BUCKET_NAME = "blog-media";

const MAX_IMAGE_WIDTH = 1600;
const WEBP_QUALITY = 0.84;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
];

export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

export interface ImageUploadOptions {
  format?: "webp" | "jpeg";
  maxWidth?: number;
  quality?: number;
}

async function loadImageDimensions(
  file: File
): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; cleanup: () => void }> {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file);
    return {
      width: bitmap.width,
      height: bitmap.height,
      draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
      cleanup: () => bitmap.close(),
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Cannot decode image"));
      el.src = objectUrl;
    });

    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

/**
 * Thu gọn kích thước ảnh và nén sang WebP (mặc định, 1600px, 84%) hoặc JPEG (cho ảnh bìa OG).
 * Giữ nguyên ảnh SVG, GIF hoặc trả về file gốc nếu trình duyệt không hỗ trợ / không cần chuyển đổi.
 */
async function compressImageFile(
  file: File,
  options?: ImageUploadOptions
): Promise<File> {
  if (
    typeof window === "undefined" ||
    typeof document === "undefined" ||
    file.type === "image/svg+xml" ||
    file.type === "image/gif"
  ) {
    return file;
  }

  const targetFormat = options?.format ?? "webp";
  const maxWidth = options?.maxWidth ?? MAX_IMAGE_WIDTH;
  const quality = options?.quality ?? (targetFormat === "jpeg" ? 0.85 : WEBP_QUALITY);
  const targetMime = targetFormat === "jpeg" ? "image/jpeg" : "image/webp";
  const targetExt = targetFormat === "jpeg" ? "jpg" : "webp";

  let loaded: Awaited<ReturnType<typeof loadImageDimensions>> | null = null;
  try {
    loaded = await loadImageDimensions(file);
    const { width, height, draw } = loaded;
    if (!width || !height) return file;

    const needsResize = width > maxWidth;
    const targetWidth = needsResize ? maxWidth : width;
    const targetHeight = needsResize
      ? Math.max(1, Math.round((height * maxWidth) / width))
      : height;

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    if (targetFormat === "jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, targetWidth, targetHeight);
    }

    draw(ctx, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, targetMime, quality);
    });

    if (!blob || blob.type !== targetMime) {
      return file;
    }

    if (blob.size >= file.size && !needsResize && file.type === targetMime) {
      return file;
    }

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "image";
    return new File([blob], `${baseName}.${targetExt}`, {
      type: targetMime,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    loaded?.cleanup();
  }
}

/**
 * Tải ảnh trực tiếp từ trình duyệt lên Supabase Storage
 * @param file File ảnh được chọn hoặc kéo thả
 * @param options Tùy chọn nén/định dạng (mặc định nén WebP tối đa 1600px)
 * @returns UploadResult chứa đường dẫn công khai (Public URL)
 */
export async function uploadImageToStorage(
  file: File,
  options?: ImageUploadOptions
): Promise<UploadResult> {
  // 1. Kiểm tra định dạng file
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      success: false,
      error: "Định dạng file không được hỗ trợ. Vui lòng chọn ảnh JPG, PNG, WebP, GIF hoặc SVG.",
    };
  }

  // 2. Kiểm tra dung lượng tối đa 50 MB
  if (file.size > MAX_FILE_SIZE) {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
    return {
      success: false,
      error: `File ảnh quá lớn (${sizeInMB} MB). Dung lượng tối đa cho phép là 50 MB.`,
    };
  }

  try {
    // 2.5. Tự động nén & resize (mặc định WebP, ảnh bìa có thể chọn JPEG)
    const fileToUpload = await compressImageFile(file, options);

    // 3. Tạo đường dẫn lưu trữ thông minh chống trùng lặp: posts/năm/tháng/timestamp-random.ext
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const fallbackExt = options?.format === "jpeg" ? "jpg" : "webp";
    const fileExt = fileToUpload.name.split(".").pop()?.toLowerCase() || fallbackExt;
    const randomId = Math.random().toString(36).substring(2, 10);
    const uniqueFileName = `${Date.now()}-${randomId}.${fileExt}`;
    const filePath = `posts/${year}/${month}/${uniqueFileName}`;

    // 4. Upload trực tiếp lên Supabase Storage
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, fileToUpload, {
        cacheControl: "31536000", // Cache 1 năm trên CDN
        upsert: false,
        contentType: fileToUpload.type,
      });

    if (error) {
      console.error("Lỗi khi tải ảnh lên Supabase Storage:", error);
      return {
        success: false,
        error: `Không thể tải ảnh lên: ${error.message}`,
      };
    }

    // 5. Lấy đường dẫn công khai (Public CDN URL)
    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(data.path);

    return {
      success: true,
      url: publicUrlData.publicUrl,
    };
  } catch (err: unknown) {
    console.error("Lỗi ngoại lệ khi upload ảnh:", err);
    return {
      success: false,
      error: "Đã xảy ra lỗi không xác định khi tải ảnh lên.",
    };
  }
}

/**
 * Xóa ảnh khỏi Supabase Storage dựa trên đường dẫn URL
 * @param publicUrl URL công khai của ảnh
 */
export async function deleteImageFromStorage(publicUrl: string): Promise<boolean> {
  try {
    const url = new URL(publicUrl);
    const pathParts = url.pathname.split(`${BUCKET_NAME}/`);
    if (pathParts.length < 2) return false;

    const filePath = decodeURIComponent(pathParts[1]);
    const { error } = await supabase.storage.from(BUCKET_NAME).remove([filePath]);
    if (error) {
      console.error("Lỗi xóa file trên Supabase:", error);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
