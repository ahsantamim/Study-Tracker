import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm md:text-base font-medium tracking-tight ring-offset-black transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#023020] focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-[#023020]/40 text-[#FAF9F6] hover:bg-[#023020] hover:shadow-lg hover:shadow-[#023020]/30 border border-[#023020]/50",
        destructive:
          "bg-red-600 text-[#FAF9F6] hover:bg-red-700 border border-red-600/50",
        outline:
          "border border-[#023020]/60 bg-[#023020]/30 backdrop-blur-xl text-[#FAF9F6] hover:bg-[#023020] hover:border-[#023020] hover:text-[#FAF9F6]",
        secondary:
          "bg-[#023020]/30 text-[#FAF9F6] hover:bg-[#023020] border border-[#023020]/50",
        ghost:
          "bg-[#023020]/20 hover:bg-[#023020]/40 hover:text-[#FAF9F6] text-[#FAF9F6]/70",
        link: "text-[#023020] underline-offset-4 hover:underline hover:text-[#023020]/80",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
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
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
