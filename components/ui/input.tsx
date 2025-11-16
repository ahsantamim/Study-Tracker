import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 md:h-11 w-full rounded-lg border border-[#023020]/50 bg-black/40 backdrop-blur-xl px-4 py-2.5 text-sm md:text-base text-[#FAF9F6] placeholder:text-[#FAF9F6]/50 ring-offset-black file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#023020] focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:border-[#023020]/70 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 tracking-tight",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
