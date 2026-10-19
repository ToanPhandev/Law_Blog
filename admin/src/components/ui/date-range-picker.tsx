"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
} from "lucide-react";

export interface DateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  placeholder?: string;
  className?: string;
}

const MONTH_NAMES = [
  "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4",
  "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8",
  "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
];

const WEEK_DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

function toDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseDateString(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}

export function DateRangePicker({
  value,
  onChange,
  placeholder = "Chọn ngày hoặc khoảng ngày...",
  className = "",
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 3 cấp độ xem lịch: "days" (ngày) | "months" (12 tháng) | "years" (các năm)
  const [viewMode, setViewMode] = useState<"days" | "months" | "years">("days");

  // Tháng và năm đang hiển thị trên lịch
  const initialDate = value?.startDate ? parseDateString(value.startDate) : new Date();
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth()); // 0-11

  // Trang các năm khi ở chế độ xem "years" (mỗi trang hiển thị 12 năm)
  const yearRangeStart = useMemo(() => {
    return Math.floor(currentYear / 12) * 12;
  }, [currentYear]);

  // Trạng thái chọn: picking "start" hay "end"
  const [pickingState, setPickingState] = useState<"start" | "end">("start");
  const [tempStart, setTempStart] = useState<string | null>(value?.startDate || null);
  const [tempEnd, setTempEnd] = useState<string | null>(value?.endDate || null);
  const [hoverDate, setHoverDate] = useState<string | null>(null);

  // Đồng bộ với props bên ngoài
  useEffect(() => {
    setTempStart(value?.startDate || null);
    setTempEnd(value?.endDate || null);
  }, [value]);

  // Bắt sự kiện click ra ngoài để đóng popup
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setViewMode("days");
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Mở popup
  const handleOpen = () => {
    if (!isOpen) {
      const activeDate = tempStart ? parseDateString(tempStart) : new Date();
      setCurrentYear(activeDate.getFullYear());
      setCurrentMonth(activeDate.getMonth());
      setViewMode("days");
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  // Click vào 1 ngày trên lưới
  const handleDayClick = (dateStr: string) => {
    if (pickingState === "start") {
      setTempStart(dateStr);
      setTempEnd(null);
      setPickingState("end");
    } else {
      // Đang chọn ngày kết thúc
      if (!tempStart) {
        setTempStart(dateStr);
        setTempEnd(null);
        setPickingState("end");
        return;
      }

      let start = tempStart;
      let end = dateStr;

      if (start > end) {
        // Đảo lại nếu click ngày trước ngày bắt đầu
        const temp = start;
        start = end;
        end = temp;
      }

      setTempStart(start);
      setTempEnd(end);
      setPickingState("start");
      onChange({ startDate: start, endDate: end });
      setIsOpen(false);
    }
  };

  // Chọn nhanh chỉ 1 ngày duy nhất (Double click hoặc nút)
  const handleSelectSingleDay = (dateStr: string) => {
    setTempStart(dateStr);
    setTempEnd(dateStr);
    setPickingState("start");
    onChange({ startDate: dateStr, endDate: dateStr });
    setIsOpen(false);
  };

  // Bấm vào tiêu đề để đổi cấp độ (Days -> Months -> Years)
  const handleHeaderTitleClick = () => {
    if (viewMode === "days") {
      setViewMode("months");
    } else if (viewMode === "months") {
      setViewMode("years");
    }
  };

  // Điều hướng nút Previous / Next
  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (viewMode === "days") {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear((y) => y - 1);
      } else {
        setCurrentMonth((m) => m - 1);
      }
    } else if (viewMode === "months") {
      setCurrentYear((y) => y - 1);
    } else if (viewMode === "years") {
      setCurrentYear((y) => y - 12);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (viewMode === "days") {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear((y) => y + 1);
      } else {
        setCurrentMonth((m) => m + 1);
      }
    } else if (viewMode === "months") {
      setCurrentYear((y) => y + 1);
    } else if (viewMode === "years") {
      setCurrentYear((y) => y + 12);
    }
  };

  // Tạo ma trận các ngày trong tháng (Lịch bắt đầu từ Thứ Hai)
  const daysInMonth = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);

    // Thứ hai là 1, CN là 0 -> chuyển sang 0-6 (T2=0, CN=6)
    let startDayOfWeek = firstDay.getDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6;

    const days: { dateStr: string; day: number; isCurrentMonth: boolean }[] = [];

    // Các ngày của tháng trước
    const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const d = prevMonthLastDay - i;
      const prevDate = new Date(currentYear, currentMonth - 1, d);
      days.push({
        dateStr: toDateString(prevDate),
        day: d,
        isCurrentMonth: false,
      });
    }

    // Các ngày của tháng hiện tại
    for (let d = 1; d <= lastDay.getDate(); d++) {
      const curDate = new Date(currentYear, currentMonth, d);
      days.push({
        dateStr: toDateString(curDate),
        day: d,
        isCurrentMonth: true,
      });
    }

    // Các ngày của tháng sau để đủ ô lưới
    const remaining = (7 - (days.length % 7)) % 7;
    for (let d = 1; d <= remaining; d++) {
      const nextDate = new Date(currentYear, currentMonth + 1, d);
      days.push({
        dateStr: toDateString(nextDate),
        day: d,
        isCurrentMonth: false,
      });
    }

    return days;
  }, [currentYear, currentMonth]);

  // Chuỗi hiển thị trên ô input duy nhất
  const displayText = useMemo(() => {
    if (!tempStart && !tempEnd) return "";
    if (tempStart && (!tempEnd || tempStart === tempEnd)) {
      return formatDisplayDate(tempStart);
    }
    return `${formatDisplayDate(tempStart!)} - ${formatDisplayDate(tempEnd!)}`;
  }, [tempStart, tempEnd]);

  // Xác định một ngày có nằm trong dải đang chọn hay không
  const getDateStatus = (dateStr: string) => {
    const start = tempStart;
    let end = tempEnd;

    // Nếu đang chọn dở và hover
    if (start && !end && hoverDate && pickingState === "end") {
      end = hoverDate;
    }

    if (!start) return { isSelected: false, isStart: false, isEnd: false, isInRange: false };

    if (start && (!end || start === end)) {
      const isStart = dateStr === start;
      return { isSelected: isStart, isStart, isEnd: isStart, isInRange: false };
    }

    let actualStart = start;
    let actualEnd = end!;
    if (actualStart > actualEnd) {
      const temp = actualStart;
      actualStart = actualEnd;
      actualEnd = temp;
    }

    const isStart = dateStr === actualStart;
    const isEnd = dateStr === actualEnd;
    const isInRange = dateStr > actualStart && dateStr < actualEnd;

    return {
      isSelected: isStart || isEnd,
      isStart,
      isEnd,
      isInRange,
    };
  };

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* 1. Ô INPUT DUY NHẤT */}
      <div
        onClick={handleOpen}
        className={`group flex items-center justify-between gap-2.5 h-9 px-3 rounded-lg border text-xs font-medium cursor-pointer select-none transition-all ${
          isOpen
            ? "border-[#c29b38] ring-2 ring-[#c29b38]/20 bg-white dark:bg-[#0f1a26]"
            : "border-gray-200 dark:border-[#1c2a3a] bg-gray-50/70 dark:bg-[#080e15] hover:border-gray-300 dark:hover:border-slate-700"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <CalendarIcon className="w-3.5 h-3.5 text-[#c29b38] shrink-0" />
          <span
            className={`truncate ${
              displayText
                ? "text-[#0f2942] dark:text-slate-100 font-semibold"
                : "text-gray-400 dark:text-slate-500"
            }`}
          >
            {displayText || placeholder}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {displayText && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setTempStart(null);
                setTempEnd(null);
                setPickingState("start");
                onChange({ startDate: "", endDate: "" });
              }}
              className="p-0.5 rounded-full hover:bg-gray-200 dark:hover:bg-slate-800 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#c29b38]" : ""
            }`}
          />
        </div>
      </div>

      {/* 2. POPUP LỊCH THẢ XUỐNG */}
      {isOpen && (
        <div className="absolute z-50 mt-1.5 left-0 sm:left-auto sm:right-0 max-w-[calc(100vw-2rem)] w-[290px] sm:w-[310px] p-4 rounded-xl border border-gray-200 dark:border-[#1c2a3a] bg-white dark:bg-[#0f1a26] shadow-xl shadow-black/10 dark:shadow-black/40 animate-in fade-in zoom-in-95 duration-150">
          {/* Header điều hướng */}
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-gray-100 dark:border-[#1c2a3a]">
            {/* Tiêu đề bấm vào để đổi cấp độ zoom */}
            <button
              type="button"
              onClick={handleHeaderTitleClick}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f2942] dark:text-[#f4d48b] hover:text-[#c29b38] dark:hover:text-[#fde68a] px-2 py-1 rounded-md hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            >
              <span>
                {viewMode === "days" && `${MONTH_NAMES[currentMonth]}, ${currentYear}`}
                {viewMode === "months" && `Năm ${currentYear}`}
                {viewMode === "years" && `${yearRangeStart} - ${yearRangeStart + 11}`}
              </span>
              <ChevronDown className="w-3 h-3 text-[#c29b38]" />
            </button>

            {/* Nút lùi / tiến */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                className="p-1 rounded-md text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="p-1 rounded-md text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 2.1 CẤP ĐỘ 1: LƯỚI NGÀY TRONG THÁNG */}
          {viewMode === "days" && (
            <div>
              {/* Thứ trong tuần */}
              <div className="grid grid-cols-7 mb-1 text-center">
                {WEEK_DAYS.map((wd) => (
                  <span
                    key={wd}
                    className="text-[11px] font-semibold text-gray-400 dark:text-slate-500 py-1"
                  >
                    {wd}
                  </span>
                ))}
              </div>

              {/* Lưới các ngày */}
              <div
                className="grid grid-cols-7 gap-y-1 text-center"
                onMouseLeave={() => setHoverDate(null)}
              >
                {daysInMonth.map(({ dateStr, day, isCurrentMonth }) => {
                  const { isSelected, isStart, isEnd, isInRange } = getDateStatus(dateStr);

                  return (
                    <div
                      key={dateStr}
                      className={`relative py-0.5 flex items-center justify-center ${
                        isInRange
                          ? "bg-[#c29b38]/15 dark:bg-[#c29b38]/20"
                          : ""
                      } ${isStart && !isEnd ? "rounded-l-full bg-gradient-to-r from-transparent to-[#c29b38]/15 dark:to-[#c29b38]/20" : ""} ${
                        isEnd && !isStart ? "rounded-r-full bg-gradient-to-l from-transparent to-[#c29b38]/15 dark:to-[#c29b38]/20" : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleDayClick(dateStr)}
                        onDoubleClick={() => handleSelectSingleDay(dateStr)}
                        onMouseEnter={() => {
                          if (pickingState === "end") setHoverDate(dateStr);
                        }}
                        className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-xs font-semibold rounded-full transition-all duration-150 ${
                          isSelected
                            ? "bg-[#0f2942] dark:bg-[#c29b38] text-white dark:text-[#080e15] shadow-xs scale-105"
                            : isInRange
                            ? "text-[#0f2942] dark:text-[#f4d48b] hover:bg-[#c29b38]/30 font-bold"
                            : isCurrentMonth
                            ? "text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800"
                            : "text-gray-300 dark:text-slate-600 hover:bg-gray-50 dark:hover:bg-slate-800/40"
                        }`}
                      >
                        {day}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Hướng dẫn nhỏ bên dưới */}
              <div className="mt-3 pt-2.5 border-t border-gray-100 dark:border-[#1c2a3a] flex items-center justify-between text-[11px] text-gray-400 dark:text-slate-500">
                <span>
                  {pickingState === "start" ? "Chọn ngày bắt đầu" : "Chọn ngày kết thúc"}
                </span>
                {tempStart && (
                  <button
                    type="button"
                    onClick={() => handleSelectSingleDay(tempStart)}
                    className="text-[#c29b38] hover:underline font-medium"
                  >
                    Chỉ chọn 1 ngày
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 2.2 CẤP ĐỘ 2: LƯỚI 12 THÁNG TRONG NĂM */}
          {viewMode === "months" && (
            <div className="grid grid-cols-3 gap-2 py-2">
              {MONTH_NAMES.map((mName, mIdx) => {
                const isCurrent =
                  mIdx === currentMonth && currentYear === new Date().getFullYear();
                return (
                  <button
                    key={mName}
                    type="button"
                    onClick={() => {
                      setCurrentMonth(mIdx);
                      setViewMode("days");
                    }}
                    className={`py-2 px-1 text-xs font-semibold rounded-lg transition-colors ${
                      isCurrent
                        ? "bg-[#0f2942] dark:bg-[#c29b38] text-white dark:text-[#080e15]"
                        : "text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {mName}
                  </button>
                );
              })}
            </div>
          )}

          {/* 2.3 CẤP ĐỘ 3: LƯỚI CÁC NĂM */}
          {viewMode === "years" && (
            <div className="grid grid-cols-3 gap-2 py-2">
              {Array.from({ length: 12 }, (_, i) => yearRangeStart + i).map((yVal) => {
                const isSelected = yVal === currentYear;
                return (
                  <button
                    key={yVal}
                    type="button"
                    onClick={() => {
                      setCurrentYear(yVal);
                      setViewMode("months");
                    }}
                    className={`py-2.5 px-1 text-xs font-semibold rounded-lg transition-colors ${
                      isSelected
                        ? "bg-[#0f2942] dark:bg-[#c29b38] text-white dark:text-[#080e15]"
                        : "text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {yVal}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
