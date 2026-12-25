import * as React from "react";
import { cn } from "@/lib/utils";

const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => {
  return (
    <select
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-xl border border-[#2A1508]/15 bg-[#FFFDF7] px-3 py-2 text-sm text-[#2A1508] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B1D6E] focus-visible:border-[#4B1D6E] disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
});
Select.displayName = "Select";

export { Select };
