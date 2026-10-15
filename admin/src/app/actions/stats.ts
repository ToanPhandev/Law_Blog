"use server";

import { prisma } from "@law-blog/database";
import { auth } from "@/auth";

export interface ViewStatPoint {
  label: string; // VD: "15/10" hoặc "Thg 10"
  fullDate: string; // VD: "15/10/2026"
  views: number;
}

export interface StatsResponse {
  success: boolean;
  data: ViewStatPoint[];
  totalViews: number;
  error?: string;
}

export interface StatsFilterParams {
  period: "7d" | "30d" | "12m" | "custom";
  scope: "all" | "mine";
  startDate?: string; // YYYY-MM-DD
  endDate?: string;   // YYYY-MM-DD
}

function formatDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatMonthKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export async function getViewStatsAction(params: StatsFilterParams): Promise<StatsResponse> {
  const session = await auth();
  const userEmail = session?.user?.email;

  if (!session?.user) {
    return { success: false, data: [], totalViews: 0, error: "Bạn chưa đăng nhập." };
  }

  const { period, scope, startDate, endDate } = params;

  try {
    // Điều kiện lọc theo bài viết
    const postWhere: any = {};
    if (scope === "mine" && userEmail) {
      postWhere.author = { email: userEmail };
    }

    const now = new Date();
    now.setHours(23, 59, 59, 999);

    if (period === "12m") {
      // 12 tháng qua
      const points: ViewStatPoint[] = [];
      const monthMap = new Map<string, number>();

      // Tạo sẵn 12 mốc tháng (từ 11 tháng trước đến tháng hiện tại)
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = formatMonthKey(d);
        monthMap.set(key, 0);
      }

      const startMonthDate = new Date(now.getFullYear(), now.getMonth() - 11, 1, 0, 0, 0, 0);

      const stats = await prisma.postViewStat.findMany({
        where: {
          date: { gte: startMonthDate, lte: now },
          post: postWhere,
        },
        select: {
          date: true,
          views: true,
        },
      });

      stats.forEach((item) => {
        const key = formatMonthKey(new Date(item.date));
        if (monthMap.has(key)) {
          monthMap.set(key, (monthMap.get(key) || 0) + item.views);
        }
      });

      let totalViews = 0;
      monthMap.forEach((views, key) => {
        const [year, month] = key.split("-");
        points.push({
          label: `T${parseInt(month, 10)}`,
          fullDate: `Tháng ${parseInt(month, 10)}/${year}`,
          views,
        });
        totalViews += views;
      });

      return { success: true, data: points, totalViews };
    }

    // Các chế độ tính theo ngày: 7d, 30d, custom
    let startDay = new Date();
    let endDay = new Date(now);

    if (period === "7d") {
      startDay.setDate(now.getDate() - 6);
      startDay.setHours(0, 0, 0, 0);
    } else if (period === "30d") {
      startDay.setDate(now.getDate() - 29);
      startDay.setHours(0, 0, 0, 0);
    } else if (period === "custom") {
      if (startDate) {
        const [y, m, d] = startDate.split("-").map(Number);
        startDay = new Date(y, m - 1, d, 0, 0, 0, 0);
      } else {
        startDay.setDate(now.getDate() - 13);
        startDay.setHours(0, 0, 0, 0);
      }

      if (endDate) {
        const [y, m, d] = endDate.split("-").map(Number);
        endDay = new Date(y, m - 1, d, 23, 59, 59, 999);
      }
    }

    // Đảm bảo startDay <= endDay
    if (startDay > endDay) {
      const temp = startDay;
      startDay = endDay;
      endDay = temp;
    }

    // Giới hạn tối đa 90 ngày cho chế độ custom để biểu đồ không bị quá dày đặc
    const diffDays = Math.ceil((endDay.getTime() - startDay.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays > 90) {
      startDay = new Date(endDay);
      startDay.setDate(endDay.getDate() - 89);
      startDay.setHours(0, 0, 0, 0);
    }

    // Chuẩn bị danh sách tất cả các ngày trong khoảng
    const dayMap = new Map<string, number>();
    const cur = new Date(startDay);
    while (cur <= endDay) {
      dayMap.set(formatDateKey(cur), 0);
      cur.setDate(cur.getDate() + 1);
    }

    const stats = await prisma.postViewStat.findMany({
      where: {
        date: { gte: startDay, lte: endDay },
        post: postWhere,
      },
      select: {
        date: true,
        views: true,
      },
    });

    stats.forEach((item) => {
      const key = formatDateKey(new Date(item.date));
      if (dayMap.has(key)) {
        dayMap.set(key, (dayMap.get(key) || 0) + item.views);
      }
    });

    const points: ViewStatPoint[] = [];
    let totalViews = 0;

    dayMap.forEach((views, key) => {
      const [year, month, day] = key.split("-");
      points.push({
        label: `${parseInt(day, 10)}/${parseInt(month, 10)}`,
        fullDate: `${day}/${month}/${year}`,
        views,
      });
      totalViews += views;
    });

    return { success: true, data: points, totalViews };
  } catch (error: any) {
    console.error("Lỗi khi lấy thống kê lượt đọc:", error);
    return {
      success: false,
      data: [],
      totalViews: 0,
      error: `Không thể tải dữ liệu: ${error?.message || "Lỗi không xác định"}`,
    };
  }
}
