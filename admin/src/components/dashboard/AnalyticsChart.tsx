"use client";

import React, { useState, useEffect, useTransition, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp,
  BarChart3,
  Globe,
  User,
  Calendar,
  Loader2,
} from "lucide-react";
import { getViewStatsAction, ViewStatPoint } from "@/app/actions/stats";
import { DateRangePicker, DateRange } from "@/components/ui/date-range-picker";

interface AnalyticsChartProps {
  initialData?: ViewStatPoint[];
  initialTotalViews?: number;
}

// Rút gọn thông minh số trên trục Y (ví dụ: 1.5k, 12k, 1.2M), tránh bị che khi số quá dài
const formatYAxisNumber = (val: number): string => {
  if (val >= 1_000_000) {
    const formatted = (val / 1_000_000).toFixed(val % 1_000_000 === 0 ? 0 : 1);
    return `${formatted}M`;
  }
  if (val >= 1_000) {
    const formatted = (val / 1_000).toFixed(val % 1_000 === 0 ? 0 : 1);
    return `${formatted}k`;
  }
  return val.toLocaleString("vi-VN");
};

export function AnalyticsChart({
  initialData = [],
  initialTotalViews = 0,
}: AnalyticsChartProps) {
  const [chartType, setChartType] = useState<"line" | "bar">("line");
  const [scope, setScope] = useState<"all" | "mine">("all");
  const [period, setPeriod] = useState<"7d" | "30d" | "12m" | "custom">("7d");

  // Khoảng ngày tùy chỉnh mặc định: 14 ngày gần nhất
  const today = new Date();
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(today.getDate() - 13);

  const formatDateYMD = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const [customRange, setCustomRange] = useState<DateRange>({
    startDate: formatDateYMD(twoWeeksAgo),
    endDate: formatDateYMD(today),
  });

  const [data, setData] = useState<ViewStatPoint[]>(initialData);
  const [totalViews, setTotalViews] = useState<number>(initialTotalViews);
  const [isPending, startTransition] = useTransition();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Tải dữ liệu từ Server Action
  const fetchData = (
    p = period,
    s = scope,
    sDate = customRange.startDate,
    eDate = customRange.endDate
  ) => {
    startTransition(async () => {
      const res = await getViewStatsAction({
        period: p,
        scope: s,
        startDate: sDate,
        endDate: eDate,
      });
      if (res.success) {
        setData(res.data);
        setTotalViews(res.totalViews);
      }
    });
  };

  // Tự động fetch khi đổi scope hoặc mốc nhanh
  useEffect(() => {
    if (period !== "custom") {
      fetchData(period, scope);
    }
  }, [period, scope]);

  // Xử lý khi người dùng chọn xong ngày ở ô DateRangePicker duy nhất
  const handleCustomRangeChange = (newRange: DateRange) => {
    setCustomRange(newRange);
    if (newRange.startDate) {
      fetchData("custom", scope, newRange.startDate, newRange.endDate || newRange.startDate);
    }
  };

  // Tìm giá trị max để tính tỉ lệ trục Y
  const maxViews = useMemo(() => {
    if (data.length === 0) return 5;
    const max = Math.max(...data.map((d) => d.views));
    return max <= 5 ? 5 : Math.ceil(max * 1.15);
  }, [data]);

  // Kích thước SVG
  const width = 800;
  const height = 260;
  const paddingLeft = 24;
  const paddingRight = 24;
  const paddingTop = 25;
  const paddingBottom = 35;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Tính tọa độ các điểm SVG theo dạng phân bổ đều (Band/Slot Scale)
  const points = useMemo(() => {
    if (data.length === 0) return [];
    const totalItems = data.length;
    const slotWidth = chartWidth / totalItems;
    return data.map((d, index) => {
      // Mỗi điểm/cột nằm chính giữa khoảng (slot) của nó
      const x = paddingLeft + (index + 0.5) * slotWidth;
      const y = paddingTop + chartHeight - (d.views / maxViews) * chartHeight;
      return { x, y, ...d };
    });
  }, [data, maxViews, chartWidth, chartHeight, paddingLeft, paddingTop]);

  // Tạo đường dẫn cong SVG mềm mại
  const linePath = useMemo(() => {
    if (points.length === 0) return "";
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return path;
  }, [points]);

  // Vùng bóng mờ gradient (Area)
  const areaPath = useMemo(() => {
    if (points.length === 0) return "";
    const bottomY = paddingTop + chartHeight;
    return `${linePath} L ${points[points.length - 1].x} ${bottomY} L ${points[0].x} ${bottomY} Z`;
  }, [linePath, points, chartHeight]);

  // Bước nhảy nhãn trục X
  const labelStep = useMemo(() => {
    if (data.length <= 8) return 1;
    if (data.length <= 15) return 2;
    if (data.length <= 31) return 4;
    return Math.ceil(data.length / 8);
  }, [data.length]);

  return (
    <div className="relative bg-white dark:bg-[#0f1a26] rounded-xl shadow-sm shadow-black/5 dark:shadow-black/20 border border-gray-200 dark:border-[#1c2a3a] p-4 sm:p-6 transition-colors">
      {/* 1. Header: Tiêu đề & Trạng thái tải + Cụm công cụ điều khiển */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5 pb-5 border-b border-gray-100 dark:border-[#1c2a3a]">
        {/* Khối tiêu đề & Trạng thái tải: In-flow, tự co giãn, tuyệt đối không bao giờ đè chữ */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start sm:items-center justify-between gap-3">
            <h3 className="font-serif text-base sm:text-lg font-bold text-[#0f2942] dark:text-slate-100 flex items-center gap-2 min-w-0 flex-1">
              <BarChart3 className="w-5 h-5 text-[#0f2942] dark:text-[#c29b38] shrink-0 transition-colors" />
              <span className="break-words leading-snug">Thống kê lượt đọc theo thời gian</span>
            </h3>

            {/* Huy hiệu nạp dữ liệu: Nằm gọn gàng bên phải tiêu đề trong cùng hàng flex */}
            <div className="shrink-0 h-6 flex items-center mt-0.5 sm:mt-0">
              <AnimatePresence>
                {isPending && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.15 }}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0f2942] dark:text-[#f4d48b] bg-[#f0f5fa] dark:bg-[#c29b38]/15 border border-[#0f2942]/20 dark:border-[#c29b38]/40 px-2.5 py-1 rounded-full shadow-2xs transition-colors shrink-0 whitespace-nowrap"
                  >
                    <Loader2 className="w-3 h-3 animate-spin text-[#0f2942] dark:text-[#f4d48b] shrink-0" />
                    <span>Đang nạp...</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Tổng cộng:{" "}
            <span className="font-bold text-[#0f2942] dark:text-[#f4d48b]">
              {totalViews.toLocaleString("vi-VN")} lượt đọc
            </span>{" "}
            trong giai đoạn này.
          </p>
        </div>

        {/* Cụm công cụ điều khiển: Tối ưu theo từng loại màn hình */}
        <div className="flex flex-col gap-2.5 w-full lg:w-[420px] shrink-0">
          {/* HÀNG 1: [Toàn trang | Bài của tôi] + [Đường | Cột] - Chia 50/50 trên Mobile */}
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-2.5 w-full">
            {/* Ô 1: Phạm vi */}
            <div className="relative flex items-center p-1 rounded-lg bg-gray-100 dark:bg-[#080e15] border border-gray-200/60 dark:border-[#1c2a3a] w-full sm:w-auto sm:shrink-0">
              {[
                { id: "all", label: "Toàn trang", icon: Globe },
                { id: "mine", label: "Bài của tôi", icon: User },
              ].map((item) => {
                const isActive = scope === item.id;
                const IconComp = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setScope(item.id as "all" | "mine")}
                    className={`relative z-10 flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      isActive
                        ? "text-[#0f2942] dark:text-[#f4d48b]"
                        : "text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200"
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="scopePill"
                        transition={{ type: "spring", stiffness: 450, damping: 35 }}
                        className="absolute inset-0 z-[-1] bg-white dark:bg-[#0f2942] rounded-md shadow-xs"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Ô 2: Loại biểu đồ (Đường ↔ Cột) */}
            <div className="relative flex items-center p-1 rounded-lg bg-gray-100 dark:bg-[#080e15] border border-gray-200/60 dark:border-[#1c2a3a] w-full sm:flex-1">
              {[
                { id: "line", label: "Đường", title: "Biểu đồ Đường", icon: TrendingUp },
                { id: "bar", label: "Cột", title: "Biểu đồ Cột", icon: BarChart3 },
              ].map((item) => {
                const isActive = chartType === item.id;
                const IconComp = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setChartType(item.id as "line" | "bar")}
                    title={item.title}
                    className={`relative z-10 flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      isActive
                        ? "text-[#0f2942] dark:text-[#f4d48b]"
                        : "text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200"
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="chartTypePill"
                        transition={{ type: "spring", stiffness: 450, damping: 35 }}
                        className="absolute inset-0 z-[-1] bg-white dark:bg-[#0f2942] rounded-md shadow-xs"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* HÀNG 2: Mốc thời gian - chữ và lề tự co giãn linh hoạt theo màn hình */}
          <div className="relative inline-flex p-1 rounded-lg bg-gray-100 dark:bg-[#080e15] border border-gray-200/60 dark:border-[#1c2a3a] w-full">
            {[
              { id: "7d", label: "7 ngày" },
              { id: "30d", label: "30 ngày" },
              { id: "12m", label: "12 tháng" },
              { id: "custom", label: "Tùy chỉnh" },
            ].map((t) => {
              const isActive = period === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setPeriod(t.id as any);
                    if (t.id === "custom") {
                      fetchData("custom", scope, customRange.startDate, customRange.endDate);
                    }
                  }}
                  className={`relative z-10 flex-1 text-center px-1 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    isActive
                      ? "text-[#0f2942] dark:text-[#f4d48b]"
                      : "text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200"
                  }`}
                >
                  {t.label}
                  {isActive && (
                    <motion.div
                      layoutId="periodPill"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                      className="absolute inset-0 z-[-1] bg-white dark:bg-[#0f2942] rounded-md shadow-xs"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Dải chọn khoảng ngày tùy chỉnh: CHỈ 1 Ô DUY NHẤT */}
      <AnimatePresence>
        {period === "custom" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-visible"
          >
            <div className="mt-4 p-3.5 sm:p-4 rounded-xl bg-gray-50/70 dark:bg-[#080e15]/60 border border-gray-200/80 dark:border-[#1c2a3a] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-slate-300">
                <Calendar className="w-4 h-4 text-[#0f2942] dark:text-[#c29b38] transition-colors" />
                <span>Khoảng thời gian thống kê:</span>
              </div>

              {/* Ô LỊCH DUY NHẤT */}
              <DateRangePicker
                value={customRange}
                onChange={handleCustomRangeChange}
                placeholder="Bấm chọn ngày hoặc khoảng ngày..."
                className="w-full sm:w-auto"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Khu vực Biểu đồ: Cột số dọc (Trục Y) cố định, không bị trôi khi vuốt trượt sang */}
      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-slate-500 text-xs">
          <Calendar className="w-10 h-10 mb-2 stroke-1 opacity-50" />
          <span>Chưa có dữ liệu lượt xem trong giai đoạn này.</span>
        </div>
      ) : (
        <div className="relative mt-6 w-full flex items-stretch select-none rounded-xl border border-gray-100 dark:border-[#1c2a3a]/60 bg-gray-50/30 dark:bg-[#080e15]/20 overflow-hidden">
          {/* CỘT SỐ HÀNG DỌC (TRỤC Y) - CHẠY THEO VÀ CỐ ĐỊNH Ở MÉP TRÁI */}
          <div
            className="w-14 sm:w-16 shrink-0 relative bg-white/95 dark:bg-[#0f1a26]/95 border-r border-gray-200/80 dark:border-[#1c2a3a] z-10 shadow-[2px_0_8px_-2px_rgba(0,0,0,0.05)] dark:shadow-[2px_0_8px_-2px_rgba(0,0,0,0.3)]"
            aria-hidden="true"
          >
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
              const topPercent = ((paddingTop + chartHeight * (1 - ratio)) / height) * 100;
              const valueLabel = Math.round(maxViews * ratio);
              return (
                <div
                  key={i}
                  style={{ top: `${topPercent}%` }}
                  className="absolute right-0 -translate-y-1/2 flex items-center justify-end gap-1.5 pr-2 w-full"
                >
                  <span
                    title={`${valueLabel.toLocaleString("vi-VN")} lượt xem`}
                    className="text-[10px] text-gray-500 dark:text-slate-400 font-mono font-semibold whitespace-nowrap"
                  >
                    {formatYAxisNumber(valueLabel)}
                  </span>
                  <span className="w-1.5 h-px bg-gray-300 dark:bg-slate-700 shrink-0" />
                </div>
              );
            })}
          </div>

          {/* VÙNG BIỂU ĐỒ - NGƯỜI DÙNG DÙNG TAY TRƯỢT SANG NGANG */}
          <div className="flex-1 overflow-x-auto min-w-0">
            <div className="min-w-[500px] sm:min-w-[620px] relative">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full h-auto overflow-visible"
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <defs>
                  {/* Style điều khiển màu sắc tự động theo Light / Dark mode */}
                  <style>{`
                    .bar-column-fill { fill: url(#barGradientLight); }
                    .bar-column-fill-hover { fill: url(#barHoverGradientLight); }
                    .chart-area-fill { fill: url(#areaGradientLight); }
                    :where(.dark, .dark *) .bar-column-fill { fill: url(#barGradientDark); }
                    :where(.dark, .dark *) .bar-column-fill-hover { fill: url(#barHoverGradientDark); }
                    :where(.dark, .dark *) .chart-area-fill { fill: url(#areaGradientDark); }
                  `}</style>

                  {/* Gradient vùng phủ cho Line Chart - SÁNG (Light Mode: Xanh Navy dịu) */}
                  <linearGradient id="areaGradientLight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0f2942" stopOpacity="0.25" />
                    <stop offset="90%" stopColor="#0f2942" stopOpacity="0.0" />
                  </linearGradient>

                  {/* Gradient vùng phủ cho Line Chart - TỐI (Dark Mode: Vàng Kim) */}
                  <linearGradient id="areaGradientDark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f4d48b" stopOpacity="0.3" />
                    <stop offset="90%" stopColor="#c29b38" stopOpacity="0.0" />
                  </linearGradient>

                  {/* Gradient cột Bar Chart - SÁNG (Light Mode: Xanh Navy sang trọng) */}
                  <linearGradient id="barGradientLight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0f2942" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#1c456b" stopOpacity="0.85" />
                  </linearGradient>

                  {/* Gradient cột Bar Chart - TỐI (Dark Mode: Vàng Kim Hoàng Gia) */}
                  <linearGradient id="barGradientDark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f4d48b" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#c29b38" stopOpacity="0.85" />
                  </linearGradient>

                  {/* Gradient cột khi hover - SÁNG (Light Mode: Xanh Royal rực sáng) */}
                  <linearGradient id="barHoverGradientLight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity="1" />
                    <stop offset="100%" stopColor="#1d4ed8" stopOpacity="1" />
                  </linearGradient>

                  {/* Gradient cột khi hover - TỐI (Dark Mode: Hổ phách ánh kim) */}
                  <linearGradient id="barHoverGradientDark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity="1" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="1" />
                  </linearGradient>
                </defs>

                {/* Đường lưới ngang */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                  const y = paddingTop + chartHeight * (1 - ratio);
                  return (
                    <line
                      key={i}
                      x1={0}
                      y1={y}
                      x2={width}
                      y2={y}
                      stroke="currentColor"
                      className="text-gray-200 dark:text-[#1c2a3a]/80"
                      strokeDasharray={ratio === 0 ? undefined : "3 3"}
                      strokeWidth={1}
                    />
                  );
                })}

              {/* 3.1 Dạng BIỂU ĐỒ ĐƯỜNG (LINE CHART) - Đồng bộ màu sắc theo Light (Navy) / Dark (Vàng Kim) */}
              {chartType === "line" && (
                <>
                  <path
                    d={areaPath}
                    className="chart-area-fill fill-[url(#areaGradientLight)] dark:fill-[url(#areaGradientDark)] transition-all duration-300 pointer-events-none"
                  />

                  <path
                    d={linePath}
                    fill="none"
                    strokeWidth={2.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="stroke-[#0f2942] dark:stroke-[#f4d48b] transition-all duration-300 pointer-events-none"
                  />

                  {/* Cột chỉ báo mờ khi hover */}
                  {hoveredIndex !== null && points[hoveredIndex] && (
                    <line
                      x1={points[hoveredIndex].x}
                      y1={paddingTop}
                      x2={points[hoveredIndex].x}
                      y2={paddingTop + chartHeight}
                      strokeWidth={1.5}
                      strokeDasharray="3 3"
                      className="stroke-[#0f2942] dark:stroke-[#f4d48b] opacity-60 transition-colors pointer-events-none"
                    />
                  )}

                  {/* Các điểm mốc tròn (Dots) */}
                  {points.map((p, idx) => {
                    const isHovered = hoveredIndex === idx;
                    return (
                      <circle
                        key={idx}
                        cx={p.x}
                        cy={p.y}
                        r={isHovered ? 6 : 3.5}
                        className={`transition-all duration-200 drop-shadow-xs pointer-events-none ${
                          isHovered
                            ? "fill-[#2563eb] dark:fill-[#fbbf24]"
                            : "fill-[#0f2942] dark:fill-[#f4d48b]"
                        }`}
                        stroke="white"
                        strokeWidth={2}
                      />
                    );
                  })}

                  {/* Dải cảm ứng dọc (Vertical Slice Hitboxes) bao phủ toàn bộ chiều cao biểu đồ */}
                  {points.map((p, idx) => {
                    const totalPoints = points.length;
                    const slotWidth = chartWidth / totalPoints;
                    return (
                      <rect
                        key={`line-slice-${idx}`}
                        x={p.x - slotWidth / 2}
                        y={paddingTop}
                        width={slotWidth}
                        height={chartHeight}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        onTouchStart={() => setHoveredIndex(idx)}
                      />
                    );
                  })}
                </>
              )}

              {/* 3.2 Dạng BIỂU ĐỒ CỘT (BAR CHART) */}
              {chartType === "bar" && (
                <g>
                  {points.map((p, idx) => {
                    const totalBars = points.length;
                    const slotWidth = chartWidth / totalBars;
                    const barWidth = Math.max(
                      4,
                      Math.min(slotWidth * 0.58, 36)
                    );
                    const barX = p.x - barWidth / 2;
                    const barHeight = Math.max(
                      3,
                      (p.views / maxViews) * chartHeight
                    );
                    const barY = paddingTop + chartHeight - barHeight;
                    const isHovered = hoveredIndex === idx;

                    return (
                      <g
                        key={idx}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        onTouchStart={() => setHoveredIndex(idx)}
                      >
                        {/* Hitbox bắt sự kiện toàn bộ chiều rộng slot của cột */}
                        <rect
                          x={p.x - slotWidth / 2}
                          y={paddingTop}
                          width={slotWidth}
                          height={chartHeight}
                          fill="transparent"
                        />

                        {/* Cột hiển thị dữ liệu - Tự động đổi màu Light (Navy) / Dark (Vàng Kim) */}
                        <rect
                          x={barX}
                          y={barY}
                          width={barWidth}
                          height={barHeight}
                          rx={Math.min(3, barWidth / 2)}
                          className={`transition-all duration-300 ${
                            isHovered
                              ? "bar-column-fill-hover fill-[url(#barHoverGradientLight)] dark:fill-[url(#barHoverGradientDark)]"
                              : "bar-column-fill fill-[url(#barGradientLight)] dark:fill-[url(#barGradientDark)]"
                          }`}
                        />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Nhãn trục X */}
              {points.map((p, idx) => {
                const shouldShow =
                  idx % labelStep === 0 || idx === points.length - 1;
                if (!shouldShow) return null;
                return (
                  <text
                    key={idx}
                    x={p.x}
                    y={height - 10}
                    textAnchor="middle"
                    className="text-[11px] fill-gray-500 dark:fill-slate-400 font-medium"
                  >
                    {p.label}
                  </text>
                );
              })}
            </svg>

            {/* Tooltip khi hover/chạm */}
            {hoveredIndex !== null && points[hoveredIndex] && (
              <div
                className="absolute z-20 pointer-events-none -translate-x-1/2 -translate-y-full mb-2 bg-[#0f2942] dark:bg-[#080e15] text-white px-3 py-1.5 rounded-lg shadow-lg border border-[#1c456b] dark:border-[#c29b38]/40 text-center transition-all duration-100"
                style={{
                  left: `${(points[hoveredIndex].x / width) * 100}%`,
                  top: `${(points[hoveredIndex].y / height) * 100}%`,
                }}
              >
                <div className="text-[11px] text-slate-200 dark:text-gray-300 font-medium whitespace-nowrap">
                  {points[hoveredIndex].fullDate}
                </div>
                <div className="text-xs font-bold text-white dark:text-[#f4d48b] whitespace-nowrap">
                  {points[hoveredIndex].views.toLocaleString("vi-VN")} lượt đọc
                </div>
              </div>
            )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
