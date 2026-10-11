"use client";

import React, { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  Moon,
  Sun,
  Sunset,
  Trees,
  Waves,
} from "lucide-react";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const themeIcons = {
  light: Sun,
  dark: Moon,
  sunset: Sunset,
  ocean: Waves,
  forest: Trees,
};

export type ThemeToggleVariant =
  "button" | "switch" | "dropdown" | "tabs" | "grid" | "radial" | "cards";
export type ThemeToggleSize = "sm" | "md" | "lg";

interface ThemeToggleProps {
  variant?: ThemeToggleVariant;
  size?: ThemeToggleSize;
  showLabel?: boolean;
  themes?: Theme[];
  className?: string;
}

function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && ["light", "dark"].includes(value);
}

export function Theme({
  variant = "button",
  size = "md",
  showLabel = false,
  themes = ["light", "dark"],
  className,
}: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Chuẩn hóa nếu theme trước đó là 'system' thành 'light' hoặc 'dark'
  useEffect(() => {
    if (theme === "system") {
      setTheme(resolvedTheme === "dark" ? "dark" : "light");
    }
  }, [theme, resolvedTheme, setTheme]);

  const sizeClasses = {
    sm: "h-8 px-2 text-xs",
    md: "h-10 px-3 text-sm",
    lg: "h-12 px-4 text-base",
  };

  const iconSizes = {
    sm: 14,
    md: 16,
    lg: 20,
  };

  if (!isMounted) {
    return (
      <div
        className={cn(
          "inline-flex items-center justify-center rounded-xl border border-transparent",
          size === "sm" ? "h-8 w-8" : size === "md" ? "h-9 w-9" : "h-10 w-10",
          className,
        )}
        aria-hidden="true"
      />
    );
  }

  const currentTheme: Theme =
    theme === "dark" || (theme === "system" && resolvedTheme === "dark")
      ? "dark"
      : "light";
  const nextTheme: Theme = currentTheme === "light" ? "dark" : "light";
  const activeThemes = themes.filter((t) => t === "light" || t === "dark");

  if (variant === "button") {
    const isLight = currentTheme === "light";

    return (
      <motion.button
        type="button"
        onClick={() => setTheme(nextTheme)}
        aria-label={
          isLight
            ? "Chuyển sang chế độ Tối (Mặt trăng)"
            : "Chuyển sang chế độ Sáng (Mặt trời)"
        }
        title={isLight ? "Chuyển sang chế độ Tối" : "Chuyển sang chế độ Sáng"}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl border transition-all duration-200",
          "border-gray-200/80 bg-white/80 text-gray-700 shadow-sm backdrop-blur-sm",
          "hover:scale-105 hover:border-gray-300 hover:bg-gray-100 hover:text-gray-900",
          "dark:border-gray-800 dark:bg-[#0f1a26]/80 dark:text-gray-300 dark:hover:border-gray-700 dark:hover:bg-[#162232] dark:hover:text-white",
          "active:scale-95",
          showLabel
            ? sizeClasses[size]
            : size === "sm"
              ? "h-8 w-8"
              : size === "md"
                ? "h-9 w-9"
                : "h-10 w-10",
          className,
        )}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          key={currentTheme}
          initial={{ rotate: -90, scale: 0.7, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex items-center justify-center"
        >
          {isLight ? (
            <Sun
              className={cn(
                size === "sm" ? "h-4 w-4" : "h-4.5 w-4.5",
                "text-amber-500",
              )}
            />
          ) : (
            <Moon
              className={cn(
                size === "sm" ? "h-4 w-4" : "h-4.5 w-4.5",
                "text-[#f4d48b]",
              )}
            />
          )}
        </motion.div>
        {showLabel && (
          <span className="text-xs font-semibold">
            {isLight ? "Chế độ Sáng" : "Chế độ Tối"}
          </span>
        )}
      </motion.button>
    );
  }

  if (variant === "switch") {
    const isLight = currentTheme === "light";

    return (
      <motion.button
        type="button"
        onClick={() => setTheme(isLight ? "dark" : "light")}
        aria-label={
          isLight ? "Chuyển sang chế độ Tối" : "Chuyển sang chế độ Sáng"
        }
        className={cn(
          "relative inline-flex items-center rounded-full border-2 transition-all duration-300",
          "border-[var(--color-border)] bg-[var(--color-muted)]",
          size === "sm"
            ? "h-6 w-11.5"
            : size === "md"
              ? "h-7 w-13"
              : "h-8 w-15",
          className,
        )}
      >
        <motion.div
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-black shadow-lg dark:bg-white",
            size === "sm" ? "h-4 w-4" : size === "md" ? "h-5 w-5" : "h-6 w-6",
          )}
          animate={{
            x: isLight ? 2 : size === "sm" ? 24 : size === "md" ? 26 : 30,
          }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          <motion.div
            key={currentTheme}
            initial={{ rotate: -180, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {isLight ? (
              <Sun
                size={size === "sm" ? 10 : size === "md" ? 12 : 14}
                className="text-amber-500"
              />
            ) : (
              <Moon
                size={size === "sm" ? 10 : size === "md" ? 12 : 14}
                className="text-[#f4d48b]"
              />
            )}
          </motion.div>
        </motion.div>
      </motion.button>
    );
  }

  if (variant === "dropdown") {
    const safeTheme: Theme = currentTheme;

    return (
      <div className="relative">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            {showLabel ? (
              <motion.button
                type="button"
                className={cn(
                  "inline-flex items-center justify-between gap-2 rounded-lg border transition-all duration-200",
                  "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-50",
                  "hover:bg-gray-100 dark:hover:bg-slate-800",
                  sizeClasses[size],
                  "min-w-[80px]",
                  className,
                )}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center gap-2">
                  {React.createElement(themeIcons[safeTheme], {
                    size: iconSizes[size],
                  })}
                  <span className="font-medium">
                    {themeConfigs[safeTheme].label}
                  </span>
                </div>
                <ChevronDown size={iconSizes[size]} />
              </motion.button>
            ) : (
              <motion.button
                type="button"
                className={cn(
                  "inline-flex items-center justify-center rounded-lg border transition-all duration-200",
                  "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-50",
                  "hover:bg-gray-100 dark:hover:bg-slate-800",
                  sizeClasses[size],
                  className,
                )}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {React.createElement(themeIcons[safeTheme], {
                  size: iconSizes[size],
                })}
              </motion.button>
            )}
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="start"
            className="z-50 min-w-[100px] space-y-1"
          >
            {activeThemes.map((themeOption) => {
              const Icon = themeIcons[themeOption];
              const isSelected = currentTheme === themeOption;

              return (
                <DropdownMenuItem
                  key={themeOption}
                  onClick={() => setTheme(themeOption)}
                  className={cn(
                    "flex items-center justify-between gap-2 px-3 py-2 cursor-pointer",
                    isSelected &&
                      "bg-gray-900 dark:bg-slate-50 text-white dark:text-slate-900",
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Icon size={iconSizes[size]} />

                    <span className="font-medium">
                      {themeConfigs[themeOption].label}
                    </span>
                  </div>
                  {isSelected && <Check size={iconSizes[size]} />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  if (variant === "tabs") {
    return (
      <Tabs
        value={currentTheme}
        onValueChange={setTheme}
        className={cn(className)}
      >
        <TabsList
          className={cn(
            "inline-flex items-center rounded-lg border p-1",
            "border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900",
          )}
        >
          {activeThemes.map((themeOption) => {
            const Icon = themeIcons[themeOption];
            const isSelected = currentTheme === themeOption;

            return (
              <TabsTrigger
                key={themeOption}
                value={themeOption}
                className={cn(
                  "relative inline-flex items-center justify-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-all",
                  size === "sm"
                    ? "h-6 px-2"
                    : size === "md"
                      ? "h-7 px-3"
                      : "h-8 px-4",
                  isSelected && "text-gray-900 dark:text-slate-50",
                )}
              >
                {isSelected && (
                  <motion.div
                    layoutId="segmented-bg"
                    className="absolute inset-0 rounded-md bg-white dark:bg-slate-800 shadow-sm"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
                <div className="relative z-10 flex items-center gap-1">
                  <Icon
                    size={size === "sm" ? 13 : size === "md" ? 14 : 16}
                    className={
                      themeOption === "light"
                        ? "text-amber-500"
                        : "text-[#f4d48b]"
                    }
                  />
                  {showLabel && <span>{themeConfigs[themeOption].label}</span>}
                </div>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>
    );
  }

  // Fallbacks for grid and radial to standard CSS variables if not fully refactored for Tailwind,
  // but they are rarely used in headers.
  if (variant === "grid") {
    return null; // Omitted for brevity since user only requested tabs
  }

  if (variant === "radial") {
    return null; // Omitted for brevity
  }

  return null;
}

export type Theme = "light" | "dark" | "system" | "sunset" | "ocean" | "forest";

export type ThemeConfig = {
  name: string;
  label: string;
  colors: {
    background: string;
    foreground: string;
    primary: string;
    secondary: string;
    accent: string;
    muted: string;
    border: string;
    card: string;
  };
};

export const themeConfigs: Record<Theme, ThemeConfig> = {
  light: {
    name: "light",
    label: "Sáng",
    colors: {
      background: "#ffffff",
      foreground: "#0f172a",
      primary: "#3b82f6",
      secondary: "#64748b",
      accent: "#f59e0b",
      muted: "#f8fafc",
      border: "#e2e8f0",
      card: "#ffffff",
    },
  },
  dark: {
    name: "dark",
    label: "Tối",
    colors: {
      background: "#0f172a",
      foreground: "#f8fafc",
      primary: "#60a5fa",
      secondary: "#94a3b8",
      accent: "#fbbf24",
      muted: "#1e293b",
      border: "#334155",
      card: "#1e293b",
    },
  },
  system: {
    name: "system",
    label: "System",
    colors: {
      background: "#ffffff",
      foreground: "#0f172a",
      primary: "#3b82f6",
      secondary: "#64748b",
      accent: "#f59e0b",
      muted: "#f8fafc",
      border: "#e2e8f0",
      card: "#ffffff",
    },
  },
  sunset: {
    name: "sunset",
    label: "Sunset",
    colors: {
      background: "",
      foreground: "",
      primary: "",
      secondary: "",
      accent: "",
      muted: "",
      border: "",
      card: "",
    },
  },
  ocean: {
    name: "ocean",
    label: "Ocean",
    colors: {
      background: "",
      foreground: "",
      primary: "",
      secondary: "",
      accent: "",
      muted: "",
      border: "",
      card: "",
    },
  },
  forest: {
    name: "forest",
    label: "Forest",
    colors: {
      background: "",
      foreground: "",
      primary: "",
      secondary: "",
      accent: "",
      muted: "",
      border: "",
      card: "",
    },
  },
};
