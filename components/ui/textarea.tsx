import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[100px] md:min-h-[120px] w-full rounded-lg border border-[#023020]/50 bg-black/40 backdrop-blur-xl px-4 py-3 text-sm md:text-base text-[#FAF9F6] placeholder:text-[#FAF9F6]/50 ring-offset-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#023020] focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:border-[#023020]/70 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 tracking-tight leading-relaxed resize-none",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };
