export interface SiteRevalidatePayload {
  tags?: string[];
  paths?: string[];
}

/**
 * Kích hoạt làm mới cache On-Demand trên ứng dụng web công khai (`app`)
 * ngay khi Admin có thao tác thay đổi bài viết, chuyên mục hoặc cài đặt.
 * Không ném lỗi nếu chưa cấu hình biến môi trường hoặc mạng tạm gián đoạn.
 */
export async function triggerSiteRevalidate(payload: SiteRevalidatePayload): Promise<void> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "")
    .trim()
    .replace(/\/+$/, "");
  const secret = process.env.REVALIDATE_SECRET?.trim() || "";

  if (!siteUrl || !secret) {
    return;
  }

  try {
    const response = await fetch(`${siteUrl}/api/revalidate/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-revalidate-secret": secret,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });

    if (!response.ok) {
      console.warn(
        `[Revalidate] Web trả về mã ${response.status} khi làm mới cache.`
      );
    }
  } catch (error) {
    console.warn("[Revalidate] Không thể ping làm mới cache web:", error);
  }
}
