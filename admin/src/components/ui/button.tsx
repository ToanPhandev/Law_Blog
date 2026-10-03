import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-colors outline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring/70 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-[#0F2942] hover:bg-[#163A5C] text-white dark:bg-[#C29B38] dark:hover:bg-[#E5C058] dark:text-[#080E15] font-semibold shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer",
        destructive:
          "bg-red-600 dark:bg-red-700 text-white shadow-sm shadow-black/5 hover:bg-red-700 dark:hover:bg-red-800 transition-all",
        outline:
          "border border-gray-200 dark:border-[#1C2A3A] bg-white dark:bg-[#0F1A26] text-[#0F2942] dark:text-[#F4D48B] hover:bg-gray-50 dark:hover:bg-[#1C2A3A] hover:border-[#0F2942] dark:hover:border-[#C29B38] shadow-sm transition-all",
        secondary:
          "bg-[#F0F5FA] dark:bg-[#1C2A3A] text-[#0F2942] dark:text-[#F4D48B] border border-transparent dark:border-[#C29B38]/30 hover:bg-[#E2EBF5] dark:hover:bg-[#25374C] shadow-sm transition-all",
        ghost: "hover:bg-[#F0F5FA] dark:hover:bg-[#1C2A3A] text-gray-700 dark:text-gray-300 hover:text-[#0F2942] dark:hover:text-[#F4D48B] transition-colors",
        link: "text-[#0F2942] dark:text-[#F4D48B] underline-offset-4 hover:underline",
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
