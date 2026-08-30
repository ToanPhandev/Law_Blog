import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-colors outline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring/70 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-gray-900 dark:bg-slate-50 text-white dark:text-slate-900 shadow-sm shadow-black/5 hover:bg-gray-900/90 dark:hover:bg-slate-50/90",
        destructive:
          "bg-red-500 dark:bg-red-900 text-white dark:text-slate-50 shadow-sm shadow-black/5 hover:bg-red-500/90 dark:hover:bg-red-900/90",
        outline:
          "border border-gray-200 dark:border-slate-800 bg-white dark:bg-transparent shadow-sm shadow-black/5 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-slate-50",
        secondary:
          "bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-slate-50 shadow-sm shadow-black/5 hover:bg-gray-100/80 dark:hover:bg-slate-800/80",
        ghost: "hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-slate-50",
        link: "text-gray-900 dark:text-slate-50 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-10 rounded-lg px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
