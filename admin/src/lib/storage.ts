import { supabase } from "./supabaseClient";

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
export const BUCKET_NAME = "blog-media";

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

/**
 * Tải ảnh trực tiếp từ trình duyệt lên Supabase Storage
 * @param file File ảnh được chọn hoặc kéo thả
 * @returns UploadResult chứa đường dẫn công khai (Public URL)
 */
export async function uploadImageToStorage(file: File): Promise<UploadResult> {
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
    // 3. Tạo đường dẫn lưu trữ thông minh chống trùng lặp: posts/năm/tháng/timestamp-random.ext
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const fileExt = file.name.split(".").pop()?.toLowerCase() || "png";
    const randomId = Math.random().toString(36).substring(2, 10);
    const uniqueFileName = `${Date.now()}-${randomId}.${fileExt}`;
    const filePath = `posts/${year}/${month}/${uniqueFileName}`;

    // 4. Upload trực tiếp lên Supabase Storage
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: "31536000", // Cache 1 năm trên CDN
        upsert: false,
        contentType: file.type,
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
  } catch (err: any) {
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
