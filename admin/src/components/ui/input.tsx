import { cn } from "@/lib/utils";
import * as React from "react";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-lg border border-gray-300 dark:border-[#1c2a3a] bg-white dark:bg-[#080e15] px-3 py-2 text-sm text-gray-900 dark:text-slate-100 shadow-xs transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 focus-visible:border-[#0f2942] dark:focus-visible:border-[#c29b38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2942]/20 dark:focus-visible:ring-[#f4d48b]/20 disabled:cursor-not-allowed disabled:opacity-50",
          type === "search" &&
            "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
          type === "file" &&
            "p-0 pr-3 italic text-gray-400 file:me-3 file:h-full file:border-0 file:border-r file:border-solid file:border-gray-300 dark:file:border-slate-700 file:bg-transparent file:px-3 file:text-sm file:font-medium file:not-italic file:text-gray-900 dark:file:text-slate-50",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
