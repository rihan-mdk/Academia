import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[96px] w-full rounded-xl border border-[#2A1508]/15 bg-[#FFFDF7] px-3.5 py-2.5 text-sm text-[#2A1508] placeholder:text-[#6B5647]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B1D6E] focus-visible:border-[#4B1D6E] disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
